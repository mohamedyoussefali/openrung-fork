package libbox

import (
	"bytes"
	"encoding/json"
	"fmt"
	"os"
)

// The family filter is a product decision, not a setting: every tunnel run gets it, there is no
// UI to turn it off, and it is applied to the config the engine is about to start, whichever
// shape connectcore built. Two layers, because either one alone leaves a hole:
//
//   - DNS: the tunnel's own resolvers become Cloudflare for Families (1.1.1.3 / 1.0.0.3, DoH,
//     still detoured through the proxy), so resolution is filtered before the exit node sees
//     anything, and the bundled adult blocklist answers NXDOMAIN locally, ahead of the resolvers.
//   - Route: plain DNS from any app is already hijacked by connectcore's rules; here we also
//     reject DNS-over-TLS/QUIC (port 853) and the well-known unfiltered DoH endpoints on 443, so
//     an app cannot take resolution out of the filtered chain with its own encrypted resolver.
//
// Everything is best effort by design: an app with a hardcoded DoH endpoint on an address not
// listed below still resolves outside the filter, and encrypted SNI hides hostnames from any
// name-based rule. The blocklist file is optional at runtime — a missing file drops the local
// list and leaves the filtered resolver in place, never the whole tunnel.
const (
	familyResolverPrimaryIPv4   = "1.1.1.3"
	familyResolverSecondaryIPv4 = "1.0.0.3"
	familyResolverTLSServerName = "family.cloudflare-dns.com"
	familyBlockRuleSetTag       = "family-block"
	familyBlockRuleSetFileName  = "geosite-category-porn.srs"
	familyFilterMarker          = familyResolverPrimaryIPv4
)

// unfilteredDoHEndpoints are the public resolvers whose DoH endpoints an app can hardcode to
// resolve around the tunnel's DNS module. These are stable anycast addresses; rejecting 443 to
// them closes the common case. The filtered Cloudflare family addresses are deliberately absent.
var unfilteredDoHEndpoints = []string{
	"1.1.1.1/32", "1.0.0.1/32", // Cloudflare, unfiltered
	"8.8.8.8/32", "8.8.4.4/32", // Google
	"9.9.9.9/32", "149.112.112.112/32", // Quad9
	"208.67.222.222/32", "208.67.220.220/32", // OpenDNS
	"94.140.14.14/32", "94.140.15.15/32", // AdGuard DNS
	"76.76.2.0/32", "76.76.10.0/32", // Control D
	"185.228.168.9/32", "185.228.169.9/32", // CleanBrowsing
	"45.90.28.0/24", "45.90.30.0/24", // NextDNS anycast
}

// applyFamilyFilter rewrites a built sing-box config into the family-filtered one. It is
// idempotent: a config that already carries the filtered resolver is returned unchanged, so a
// retried or re-validated run cannot stack duplicate rules.
func applyFamilyFilter(configJSON []byte, ruleSetPath string) ([]byte, error) {
	// An empty or null config is not a tunnel request: the engine's own validation rejects it, so
	// there is nothing to filter and no unfiltered run to prevent here.
	trimmed := bytes.TrimSpace(configJSON)
	if len(trimmed) == 0 || string(trimmed) == "null" {
		return configJSON, nil
	}
	var config map[string]any
	if err := json.Unmarshal(configJSON, &config); err != nil {
		// Not JSON at all: such a config cannot start a tunnel (the engine rejects it), so there
		// is nothing to filter and no unfiltered run to prevent. The launch-failure tests rely on
		// reaching the service with exactly this input.
		return configJSON, nil
	}
	dns, ok := config["dns"].(map[string]any)
	if !ok {
		// No DNS block at all: such a config cannot resolve anything, so there is no resolver to
		// filter and nothing to fail. A config WITH a DNS block that we cannot recognise below is
		// a hard error instead - that is the case where an unfiltered tunnel would be possible.
		return configJSON, nil
	}
	servers, ok := dns["servers"].([]any)
	if !ok || len(servers) == 0 {
		return nil, fmt.Errorf("family filter: config has no dns servers")
	}

	if familyFilterApplied(servers) {
		return configJSON, nil
	}

	// Replace the resolvers in place and keep their tags: dns.final, the probe-priority rules and
	// route.default_domain_resolver all reference "dns-0"/"dns-1" by tag, and the split-tunnel
	// bypass resolvers (dialed directly, in-country) must keep working untouched.
	replaced := 0
	for index, raw := range servers {
		server, ok := raw.(map[string]any)
		if !ok {
			continue
		}
		switch server["tag"] {
		case "dns-0":
			server["server"] = familyResolverPrimaryIPv4
		case "dns-1":
			server["server"] = familyResolverSecondaryIPv4
		default:
			continue
		}
		server["type"] = "https"
		server["detour"] = "proxy"
		server["tls"] = map[string]any{
			"enabled":     true,
			"server_name": familyResolverTLSServerName,
		}
		servers[index] = server
		replaced++
	}
	if replaced == 0 {
		return nil, fmt.Errorf("family filter: no dns-0/dns-1 resolver to replace")
	}
	dns["servers"] = servers

	blocklistActive := ruleSetPath != ""
	if blocklistActive {
		if _, err := os.Stat(ruleSetPath); err != nil {
			// Fail open on the list only: the filtered resolver above still applies.
			blocklistActive = false
		}
	}

	if blocklistActive {
		route, ok := config["route"].(map[string]any)
		if !ok {
			return nil, fmt.Errorf("family filter: config has no route block")
		}
		ruleSets, _ := route["rule_set"].([]any)
		route["rule_set"] = append(ruleSets, map[string]any{
			"type":   "local",
			"format": "binary",
			"tag":    familyBlockRuleSetTag,
			"path":   ruleSetPath,
		})
		config["route"] = route

		// Answer blocked names locally, before any resolver runs, so the refusal is the tunnel's
		// own and does not depend on the exit node or on what the provider does.
		dnsRules, _ := dns["rules"].([]any)
		dns["rules"] = append([]any{map[string]any{
			"action":   "predefined",
			"rcode":    "NXDOMAIN",
			"rule_set": []any{familyBlockRuleSetTag},
		}}, dnsRules...)
	}
	config["dns"] = dns

	route, ok := config["route"].(map[string]any)
	if !ok {
		return nil, fmt.Errorf("family filter: config has no route block")
	}
	rules, _ := route["rules"].([]any)
	insertAt := 0
	for index, raw := range rules {
		if rule, ok := raw.(map[string]any); ok {
			if action, _ := rule["action"].(string); action == "hijack-dns" {
				insertAt = index + 1
			}
		}
	}
	added := []any{
		map[string]any{"action": "reject", "port": 853, "no_drop": true},
		map[string]any{"action": "reject", "port": 443, "ip_cidr": unfilteredDoHEndpoints, "no_drop": true},
	}
	if blocklistActive {
		added = append(added, map[string]any{"action": "reject", "rule_set": []any{familyBlockRuleSetTag}, "no_drop": true})
	}
	combined := make([]any, 0, len(rules)+len(added))
	combined = append(combined, rules[:insertAt]...)
	combined = append(combined, added...)
	combined = append(combined, rules[insertAt:]...)
	route["rules"] = combined
	config["route"] = route

	out, err := json.Marshal(config)
	if err != nil {
		return nil, fmt.Errorf("family filter: marshal config: %w", err)
	}
	return out, nil
}

func familyFilterApplied(servers []any) bool {
	for _, raw := range servers {
		server, ok := raw.(map[string]any)
		if !ok {
			continue
		}
		if address, _ := server["server"].(string); address == familyFilterMarker {
			return true
		}
	}
	return false
}
