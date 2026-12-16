const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
  mode: 'development',
  devtool: 'source-map',
  entry: {
    requests: './src/screenController.js',       // Powers requests.html
    requestSummary: './src/requestSummaryUI.js', // Powers requestSummaryUI.html
    index: './src/index.js' //powers index.html
  },
  output: {
    filename: '[name].[contenthash].js',
    path: path.resolve(__dirname, 'dist'),
    clean: true,
  },
  module: {
    rules: [
      {
        test: /\.js$/,
        exclude: /node_modules/,
        type: 'javascript/esm', // Forces Webpack to parse .js files as ES Modules
        resolve: {
          fullySpecified: false, // Allows imports with or without .js extensions
        },
      },
      {
        test: /\.css$/i,
        use: ['style-loader', 'css-loader'],
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: './src/index.html',
      filename: 'index.html',
      chunks: ['index'],
    }),
    new HtmlWebpackPlugin({
      template: './src/requests.html',
      filename: 'requests.html',
      chunks: ['requests'],
    }),
    new HtmlWebpackPlugin({
      template: './src/requestSummary.html',
      filename: 'requestSummary.html',
      chunks: ['requestSummary'],
    }),
  ],
  devServer: {
  static: './dist',
  historyApiFallback: false, 
}
};