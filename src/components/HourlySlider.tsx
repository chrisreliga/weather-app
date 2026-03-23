import React, { useRef, useState } from "react";
import {
  View,
  Text,
  PanResponder,
  StyleSheet,
  LayoutChangeEvent,
  DimensionValue,
} from "react-native";
import { formatHour, formatTemp, isHourDay } from "../utils/formatters";
import { getWeatherEmoji } from "../utils/weatherCodes";
import { TemperatureUnit } from "../types/weather";
import { ORANGE } from "../theme/colors";

interface HourPoint {
  time: string;
  temperature: number;
  weathercode: number;
}

interface Props {
  hours: HourPoint[];
  unit: TemperatureUnit;
}

const DOT_COUNT = 12;

const TEXT_SHADOW = {
  textShadowColor: "rgba(0,0,0,0.55)",
  textShadowOffset: { width: 0, height: 1 },
  textShadowRadius: 5,
};

// Convert to °F for threshold comparison regardless of display unit
function toFahrenheit(temp: number, unit: TemperatureUnit): number {
  return unit === "C" ? (temp * 9) / 5 + 32 : temp;
}

function getTempColor(temp: number, unit: TemperatureUnit): string {
  const f = toFahrenheit(temp, unit);
  if (f > 99) return "#FF3B30"; // red — extreme heat
  if (f < 33) return "#5AC8FA"; // blue — cold
  return "#FFFFFF"; // default white
}

export default function HourlySlider({ hours, unit }: Props) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const trackWidthRef = useRef(0);

  const count = Math.min(DOT_COUNT, hours.length);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (evt) => {
        if (trackWidthRef.current === 0) return;
        const x = Math.max(
          0,
          Math.min(evt.nativeEvent.locationX, trackWidthRef.current),
        );
        setSelectedIndex(
          Math.max(
            0,
            Math.min(
              count - 1,
              Math.round((x / trackWidthRef.current) * (count - 1)),
            ),
          ),
        );
      },
      onPanResponderMove: (evt) => {
        if (trackWidthRef.current === 0) return;
        const x = Math.max(
          0,
          Math.min(evt.nativeEvent.locationX, trackWidthRef.current),
        );
        setSelectedIndex(
          Math.max(
            0,
            Math.min(
              count - 1,
              Math.round((x / trackWidthRef.current) * (count - 1)),
            ),
          ),
        );
      },
    }),
  ).current;

  const onTrackLayout = (e: LayoutChangeEvent) => {
    trackWidthRef.current = e.nativeEvent.layout.width;
  };

  if (count < 2) return null;

  const selected = hours[selectedIndex] ?? hours[0];
  const activePercent = (selectedIndex / (count - 1)) * 100;
  const emoji = getWeatherEmoji(selected.weathercode, isHourDay(selected.time));
  const tempColor = getTempColor(selected.temperature, unit);

  return (
    <View style={styles.container}>
      {/* Readout: time on left, icon + temp on right */}
      <View style={styles.readout}>
        <Text style={[styles.readoutTime, TEXT_SHADOW]}>
          {selectedIndex === 0 ? "Now" : formatHour(selected.time)}
        </Text>
        <View style={styles.readoutRight}>
          <Text style={styles.readoutIcon}>{emoji}</Text>
          <Text style={[styles.readoutTemp, TEXT_SHADOW, { color: tempColor }]}>
            {formatTemp(selected.temperature, unit)}
          </Text>
        </View>
      </View>

      {/* Track + thumb — gesture area */}
      <View
        style={styles.trackArea}
        onLayout={onTrackLayout}
        {...panResponder.panHandlers}
      >
        {/* Dim full track */}
        <View style={styles.track} />

        {/* Orange filled portion */}
        <View
          style={[styles.trackFill, { width: `${activePercent}%` as DimensionValue }]}
        />

        {/* Thumb circle at current position */}
        <View style={[styles.thumbWrap, { left: `${activePercent}%` as DimensionValue }]}>
          <View style={styles.thumb} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 20,
    paddingHorizontal: 4,
  },

  // ── Readout ──────────────────────────────────────────────────
  readout: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 18,
  },
  readoutTime: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255,255,255,0.65)",
    letterSpacing: 0.3,
  },
  readoutRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  readoutIcon: {
    fontSize: 24,
  },
  readoutTemp: {
    fontSize: 28,
    fontWeight: "700",
    lineHeight: 30,
  },

  // ── Track ────────────────────────────────────────────────────
  trackArea: {
    height: 28,
    justifyContent: "center",
    position: "relative",
  },
  track: {
    position: "absolute",
    left: 0,
    right: 0,
    height: 2,
    borderRadius: 1,
    backgroundColor: "rgba(255,255,255,0.2)",
  },
  trackFill: {
    position: "absolute",
    left: 0,
    height: 2,
    borderRadius: 1,
    backgroundColor: ORANGE,
  },

  // ── Thumb ────────────────────────────────────────────────────
  thumbWrap: {
    position: "absolute",
    width: 18,
    height: 18,
    marginLeft: -9,
    alignItems: "center",
    justifyContent: "center",
  },
  thumb: {
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: ORANGE,
    shadowColor: ORANGE,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 8,
  },
});
