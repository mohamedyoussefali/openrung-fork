import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { ScreenHeader } from '../components/ScreenHeader';
import { useStrings } from '../i18n';
import { layout } from '../layout';
import { monoFont, palette, tokens } from '../theme';
import {
  formatMbps,
  formatMs,
  runSpeedTest,
  speedTestAvailable,
  subscribeToSpeedProgress,
  type PingResult,
  type SpeedResult,
} from '../fork/speedTest';

/**
 * Speed test inside the app: latency, download and upload, measured by the app itself through the
 * running tunnel. Nothing opens a browser and nothing leaves the app.
 *
 * The number it reports is what this VPN gives you, not the phone's raw line speed - a slow exit
 * node shows as a slow number, which is the point of measuring here.
 */

type Phase = 'idle' | 'running' | 'done' | 'failed';

interface SpeedTestScreenProps {
  onBack: () => void;
}

export function SpeedTestScreen({ onBack }: SpeedTestScreenProps): React.JSX.Element {
  const s = useStrings();
  const [phase, setPhase] = useState<Phase>('idle');
  const [ping, setPing] = useState<PingResult | null>(null);
  const [download, setDownload] = useState<SpeedResult | null>(null);
  const [upload, setUpload] = useState<SpeedResult | null>(null);
  const [live, setLive] = useState<{ phase: string; mbps: number } | null>(null);

  useEffect(() => {
    if (phase !== 'running') {
      return undefined;
    }
    return subscribeToSpeedProgress(progress =>
      setLive({ phase: progress.phase, mbps: progress.mbps }),
    );
  }, [phase]);

  const start = useCallback(async () => {
    setPhase('running');
    setPing(null);
    setDownload(null);
    setUpload(null);
    setLive(null);
    try {
      const result = await runSpeedTest();
      setPing(result.ping);
      setDownload(result.download);
      setUpload(result.upload);
      setPhase('done');
    } catch {
      setPhase('failed');
    }
  }, []);

  const running = phase === 'running';

  return (
    <View style={styles.root}>
      <ScreenHeader title={s.speedTestTitle} onBack={onBack} />
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={[styles.content, layout.column]}>
          <Text style={styles.intro}>{s.speedTestIntro}</Text>

          <View style={styles.metrics}>
            <Metric
              label={s.speedTestPing}
              value={formatMs(ping === null ? null : ping.averageMs)}
              unit={s.speedTestUnitMs}
            />
            <Metric
              label={s.speedTestDownload}
              value={formatMbps(download === null ? null : download.mbps)}
              unit={s.speedTestUnitMbps}
              live={running && live?.phase === 'download' ? formatMbps(live.mbps) : null}
            />
            <Metric
              label={s.speedTestUpload}
              value={formatMbps(upload === null ? null : upload.mbps)}
              unit={s.speedTestUnitMbps}
              live={running && live?.phase === 'upload' ? formatMbps(live.mbps) : null}
            />
          </View>

          {!speedTestAvailable ? <Text style={styles.error}>{s.speedTestUnavailable}</Text> : null}
          {phase === 'failed' ? <Text style={styles.error}>{s.speedTestFailed}</Text> : null}
          {phase === 'done' && ping !== null ? (
            <Text style={styles.footnote}>
              {s.speedTestLatencyDetail(formatMs(ping.minMs), formatMs(ping.maxMs))}
            </Text>
          ) : null}

          <Pressable
            onPress={start}
            disabled={running || !speedTestAvailable}
            style={({ pressed }) => [
              styles.button,
              (running || !speedTestAvailable) && styles.buttonBusy,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
          >
            <Text style={styles.buttonLabel}>{running ? s.speedTestRunning : s.speedTestRun}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

function Metric({
  label,
  value,
  unit,
  live = null,
}: {
  label: string;
  value: string;
  unit: string;
  live?: string | null;
}): React.JSX.Element {
  const shown = live ?? value;
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <View style={styles.metricValueRow}>
        <Text style={styles.metricValue}>{shown}</Text>
        <Text style={styles.metricUnit}>{unit}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: palette.screen },
  scroll: { padding: 20 },
  content: { gap: 18 },
  intro: { color: palette.bodyText, fontFamily: monoFont, fontSize: 14, lineHeight: 21 },
  metrics: { gap: 12 },
  metric: {
    borderWidth: 1,
    borderColor: palette.borderDim,
    backgroundColor: palette.panel,
    borderRadius: tokens.radiusMd,
    padding: 16,
    gap: 6,
  },
  metricLabel: {
    color: palette.dimText,
    fontFamily: monoFont,
    fontSize: 12,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  metricValueRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  metricValue: {
    color: palette.terminalGreen,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 30,
    textShadowColor: tokens.glowSoft,
    textShadowRadius: 12,
  },
  metricUnit: { color: palette.dimText, fontFamily: monoFont, fontSize: 13, paddingBottom: 5 },
  error: { color: palette.consoleError, fontFamily: monoFont, fontSize: 13 },
  footnote: { color: palette.dimText, fontFamily: monoFont, fontSize: 12 },
  button: {
    height: 52,
    borderRadius: 26,
    backgroundColor: palette.terminalGreen,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: tokens.glow,
    shadowOpacity: 1,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  buttonBusy: { opacity: 0.6 },
  buttonLabel: {
    color: palette.onGreenText,
    fontFamily: monoFont,
    fontWeight: 'bold',
    fontSize: 15,
    letterSpacing: 0.5,
  },
  pressed: { opacity: 0.85 },
});
