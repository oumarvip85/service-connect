import React from "react";
import { View, StyleSheet } from "react-native";
import MapView from "react-native-maps";

interface Props {
  latitude: number;
  longitude: number;
  onRegionChangeComplete: (region: { latitude: number; longitude: number; latitudeDelta: number; longitudeDelta: number }) => void;
  children?: React.ReactNode;
}

export default function AddressPickerNativeMap({ latitude, longitude, onRegionChangeComplete, children }: Props) {
  return (
    <MapView
      style={StyleSheet.absoluteFill}
      initialRegion={{
        latitude,
        longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      }}
      region={{
        latitude,
        longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      }}
      onRegionChangeComplete={onRegionChangeComplete}
      showsUserLocation
      showsMyLocationButton
    >
      {children}
    </MapView>
  );
}
