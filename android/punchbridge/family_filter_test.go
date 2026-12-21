package libbox

import (
	"encoding/json"
	"os"
	"path/filepath"
	"testing"
)

// baseConfig mirrors the shape connectcore emits for a mobile tunnel: two proxied DoH resolvers
// tagged dns-0/dns-1, probe-priority DNS rules, and the hijack/reject route rules.
const baseConfig = `{
  "dns": {
    "final": "dns-1",
    "rules": [
      {"action": "evaluate", "server": "dns-0", "timeout": "2s", "domain_suffix": ["probe.openrung.org"]},
      {"server": "dns-1", "timeout": "3s", "domain_suffix": ["probe.openrung.org"]}
    ],
    "servers": [
      {"tag": "dns-0", "type": "https", "server": "1.1.1.1", "detour": "proxy",
       "tls": {"enabled": true, "server_name": "cloudflare-dns.com"}},
      {"tag": "dns-1", "type": "https", "server": "8.8.8.8", "detour": "proxy",
       "tls": {"enabled": true, "server_name": "dns.google"}}
    ],
    "timeout": "3s"
  },
  "inbounds": [{"type": "tun", "tag": "tun-in", "address": ["172.19.0.1/30"], "dns_mode": "hijack"}],
  "outbounds": [{"type": "vless", "tag": "proxy"}, {"type": "direct", "tag": "direct"}],
  "route": {
    "final": "proxy",
    "default_domain_resolver": "dns-0",
    "rules": [
      {"action": "hijack-dns", "protocol": "dns"},
      {"action": "hijack-dns", "port": 53},
      {"action": "reject", "ip_cidr": ["198.18.0.0/15"], "no_drop": true},
      {"action": "reject", "network": "udp", "port": 443, "no_drop": true}
    ]
  }
}`

func decodeConfig(t *testing.T, raw []byte) map[string]any {
	t.Helper()
	var config map[string]any
	if err := json.Unmarshal(raw, &config); err != nil {
		t.Fatalf("transformed config is not valid JSON: %v", err)
	}
	return config
}

func rules(t *testing.T, config map[string]any, block string) []any {
	t.Helper()
	section, ok := config[block].(map[string]any)
	if !ok {
		t.Fatalf("config has no %s block", block)
	}
	list, _ := section["rules"].([]any)
	return list
}

func TestFamilyFilterReplacesResolversAndKeepsTags(t *testing.T) {
	out, err := applyFamilyFilter([]byte(baseConfig), "")
	if err != nil {
		t.Fatalf("applyFamilyFilter: %v", err)
	}
	config := decodeConfig(t, out)
	dns := config["dns"].(map[string]any)
	if dns["final"] != "dns-1" {
		t.Fatalf("dns.final changed to %v; probe rules and default_domain_resolver key off the tag", dns["final"])
	}
	servers := dns["servers"].([]any)
	first := servers[0].(map[string]any)
	second := servers[1].(map[string]any)
	if first["server"] != familyResolverPrimaryIPv4 || second["server"] != familyResolverSecondaryIPv4 {
		t.Fatalf("resolvers not replaced: %v / %v", first["server"], second["server"])
	}
	for _, server := range []map[string]any{first, second} {
		if server["tag"] == nil || server["detour"] != "proxy" || server["type"] != "https" {
			t.Fatalf("resolver lost its tag/type/detour: %v", server)
		}
		tls, _ := server["tls"].(map[string]any)
		if tls["server_name"] != familyResolverTLSServerName || tls["enabled"] != true {
			t.Fatalf("resolver TLS name not pinned to the family endpoint: %v", tls)
		}
	}
}

func TestFamilyFilterAddsBypassRejectsAfterDNSHijack(t *testing.T) {
	out, err := applyFamilyFilter([]byte(baseConfig), "")
	if err != nil {
		t.Fatalf("applyFamilyFilter: %v", err)
	}
	list := rules(t, decodeConfig(t, out), "route")

	// The two hijack rules must stay first: DNS has to reach the module before any reject runs.
	if list[0].(map[string]any)["action"] != "hijack-dns" || list[1].(map[string]any)["action"] != "hijack-dns" {
		t.Fatalf("DNS hijack rules are no longer first: %v", list[:2])
	}
	var dot, doh bool
	for _, raw := range list[2:4] {
		rule := raw.(map[string]any)
		if rule["action"] != "reject" {
			t.Fatalf("expected reject rules right after the hijack rules, got %v", rule)
		}
		if port, ok := rule["port"].(float64); ok && port == 853 {
			dot = true
		}
		if cidrs, ok := rule["ip_cidr"].([]any); ok && len(cidrs) > 0 {
			doh = true
			for _, cidr := range cidrs {
				if cidr == familyResolverPrimaryIPv4+"/32" || cidr == familyResolverSecondaryIPv4+"/32" {
					t.Fatalf("the filtered resolver must not be blocked: %v", cidr)
				}
			}
		}
	}
	if !dot || !doh {
		t.Fatalf("missing DoT (853) or DoH endpoint reject: dot=%v doh=%v", dot, doh)
	}
	// The upstream reject rules must survive in order after the inserted ones.
	if len(list) != 6 {
		t.Fatalf("expected 6 route rules, got %d: %v", len(list), list)
	}
}

func TestFamilyFilterBlocksBundledListLocally(t *testing.T) {
	path := filepath.Join(t.TempDir(), familyBlockRuleSetFileName)
	if err := os.WriteFile(path, []byte("SRS"), 0o600); err != nil {
		t.Fatalf("write rule set: %v", err)
	}
	out, err := applyFamilyFilter([]byte(baseConfig), path)
	if err != nil {
		t.Fatalf("applyFamilyFilter: %v", err)
	}
	config := decodeConfig(t, out)

	dnsRules := rules(t, config, "dns")
	first := dnsRules[0].(map[string]any)
	if first["action"] != "predefined" || first["rcode"] != "NXDOMAIN" {
		t.Fatalf("blocked names must be answered NXDOMAIN locally and first: %v", first)
	}
	if len(dnsRules) != 3 {
		t.Fatalf("expected the blocklist rule plus the two probe rules, got %d", len(dnsRules))
	}

	route := config["route"].(map[string]any)
	ruleSets, _ := route["rule_set"].([]any)
	if len(ruleSets) != 1 {
		t.Fatalf("expected one bundled rule set, got %v", ruleSets)
	}
	entry := ruleSets[0].(map[string]any)
	if entry["tag"] != familyBlockRuleSetTag || entry["type"] != "local" || entry["format"] != "binary" || entry["path"] != path {
		t.Fatalf("rule set entry malformed: %v", entry)
	}

	var listReject bool
	for _, raw := range rules(t, config, "route") {
		rule := raw.(map[string]any)
		if sets, ok := rule["rule_set"].([]any); ok && len(sets) == 1 && sets[0] == familyBlockRuleSetTag && rule["action"] == "reject" {
			listReject = true
		}
	}
	if !listReject {
		t.Fatalf("no route-level reject for the bundled list")
	}
}

func TestFamilyFilterFailsOpenOnMissingList(t *testing.T) {
	out, err := applyFamilyFilter([]byte(baseConfig), filepath.Join(t.TempDir(), "absent.srs"))
	if err != nil {
		t.Fatalf("a missing list must not fail the run: %v", err)
	}
	config := decodeConfig(t, out)
	if _, ok := config["route"].(map[string]any)["rule_set"]; ok {
		t.Fatalf("missing list must not be referenced in the config")
	}
	if len(rules(t, config, "dns")) != 2 {
		t.Fatalf("missing list must not add a DNS rule")
	}
	servers := config["dns"].(map[string]any)["servers"].([]any)
	if servers[0].(map[string]any)["server"] != familyResolverPrimaryIPv4 {
		t.Fatalf("filtered resolver must still apply without the list")
	}
}

func TestFamilyFilterIsIdempotent(t *testing.T) {
	first, err := applyFamilyFilter([]byte(baseConfig), "")
	if err != nil {
		t.Fatalf("applyFamilyFilter: %v", err)
	}
	second, err := applyFamilyFilter(first, "")
	if err != nil {
		t.Fatalf("re-applying must not fail: %v", err)
	}
	if string(first) != string(second) {
		t.Fatalf("second application changed the config")
	}
}

func TestFamilyFilterRejectsUnrecognisedDNS(t *testing.T) {
	// A config that carries a DNS block we cannot filter is the dangerous case: it would resolve
	// through whatever the builder chose. That is a hard error, never an unfiltered run.
	unrecognised := `{"dns":{"servers":[{"tag":"other","type":"https","server":"8.8.8.8"}]},"route":{"rules":[]}}`
	if _, err := applyFamilyFilter([]byte(unrecognised), ""); err == nil {
		t.Fatalf("a DNS block without dns-0/dns-1 must be an error")
	}
	// A config with no DNS block at all cannot resolve anything, so it passes through untouched.
	noDNS := `{"route":{}}`
	out, err := applyFamilyFilter([]byte(noDNS), "")
	if err != nil {
		t.Fatalf("a config without DNS must pass through: %v", err)
	}
	if string(out) != noDNS {
		t.Fatalf("a config without DNS was modified")
	}
}
