import React, { useRef, useEffect } from "react";
import { Animated, StyleSheet } from "react-native";

type FadeInViewProps = {
  flash: boolean;
};

const AnimatedFlash: React.FC<FadeInViewProps> = (props) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 0.5,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start();
  }, [props.flash]);

  return (
    <Animated.View // Special animatable View
      style={{
        ...styles.flash,
        opacity: fadeAnim, // Bind opacity to animated value
      }}
    ></Animated.View>
  );
};

const styles = StyleSheet.create({
  flash: {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100%",
    height: "100%",
    backgroundColor: "white",
    zIndex: 2,
  },
});

export default AnimatedFlash;
