const path = require('path');

module.exports = {
  entry: './src/screenController.js',
  output: {
    filename: 'bundle.js',
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        type: 'javascript/esm',
        resolve: {
          fullySpecified: false,
        },
      },
    ],
  },
  mode: 'development',
  devtool: 'eval-source-map',
};