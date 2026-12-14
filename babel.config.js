module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Reanimated debe ir siempre el último
    plugins: ['react-native-reanimated/plugin'],
  };
};
