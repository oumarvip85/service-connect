import MapView, { Marker, PROVIDER_GOOGLE } from "react-native-maps";
import { StyleSheet } from "react-native";

type Props = {
  latitude: number;
  longitude: number;
  title?: string;
  subtitle?: string;
  providerLatitude?: number;
  providerLongitude?: number;
  providerTitle?: string;
  height?: number;
};

export default function NativeMap({
  latitude, longitude, title, subtitle,
  providerLatitude, providerLongitude, providerTitle,
  height = 160,
}: Props) {
  return (
    <MapView
      provider={PROVIDER_GOOGLE}
      style={[styles.map, { height }]}
      region={{ latitude, longitude, latitudeDelta: 0.025, longitudeDelta: 0.025 }}
      scrollEnabled={false}
      zoomEnabled={false}
    >
      <Marker
        coordinate={{ latitude, longitude }}
        title={title}
        description={subtitle}
        pinColor="#1E3A5F"
      />
      {providerLatitude != null && providerLongitude != null && (
        <Marker
          coordinate={{ latitude: providerLatitude, longitude: providerLongitude }}
          title={providerTitle ?? "Prestataire"}
          pinColor="#10B981"
        />
      )}
    </MapView>
  );
}

const styles = StyleSheet.create({
  map: { width: "100%" },
});
