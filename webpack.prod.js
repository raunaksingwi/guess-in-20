const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const webpack = require("webpack");
const { BundleAnalyzerPlugin } = require("webpack-bundle-analyzer");

module.exports = {
  entry: "./src/index.tsx",
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: "[name].[contenthash].js",
    chunkFilename: "[name].[contenthash].chunk.js",
    publicPath: "/",
    clean: true,
  },
  resolve: {
    extensions: [".web.tsx", ".web.ts", ".tsx", ".ts", ".web.js", ".js"],
    alias: {
      "react-native$": "react-native-web",
      "react-native-vector-icons/MaterialIcons":
        "react-native-vector-icons/dist/MaterialIcons",
      "react-native-vector-icons/MaterialCommunityIcons":
        "react-native-vector-icons/dist/MaterialCommunityIcons",
      "react-native-vector-icons/Ionicons":
        "react-native-vector-icons/dist/Ionicons",
      "react-native-vector-icons/FontAwesome":
        "react-native-vector-icons/dist/FontAwesome",
      "react-native-vector-icons/FontAwesome5":
        "react-native-vector-icons/dist/FontAwesome5",
      "react-native-vector-icons/Feather":
        "react-native-vector-icons/dist/Feather",
      "react-native-vector-icons/AntDesign":
        "react-native-vector-icons/dist/AntDesign",
    },
  },
  module: {
    rules: [
      {
        test: /\.(ts|tsx|js|jsx)$/,
        exclude:
          /node_modules\/(?!(react-native-elements|react-native-vector-icons|react-native-ratings))/,
        use: {
          loader: "babel-loader",
          options: {
            cacheDirectory: true,
            cacheCompression: true,
          },
        },
      },
      {
        test: /\.css$/,
        use: ["style-loader", "css-loader"],
      },
      {
        test: /\.(png|jpe?g|gif|svg)$/,
        type: "asset/resource",
        generator: {
          filename: "assets/images/[name].[hash][ext]",
        },
      },
      {
        test: /\.(woff|woff2|eot|ttf|otf)$/,
        type: "asset/resource",
        generator: {
          filename: "assets/fonts/[name].[hash][ext]",
        },
      },
    ],
  },
  plugins: [
    new HtmlWebpackPlugin({
      template: "./public/index.html",
      filename: "index.html",
      inject: true,
      minify: {
        removeComments: true,
        collapseWhitespace: true,
        removeRedundantAttributes: true,
        useShortDoctype: true,
        removeEmptyAttributes: true,
        removeStyleLinkTypeAttributes: true,
        keepClosingSlash: true,
        minifyJS: true,
        minifyCSS: true,
        minifyURLs: true,
      },
    }),
    new CopyWebpackPlugin({
      patterns: [
        {
          from: "public",
          to: ".",
          globOptions: {
            ignore: ["**/index.html"], // Exclude index.html as it's handled by HtmlWebpackPlugin
          },
          filter: (resourcePath) => {
            // Only copy PWA-related files and assets
            const fileName = path.basename(resourcePath);
            const pwaFiles = [
              'manifest.json',
              'sw.js',
              'browserconfig.xml',
              'icon.svg',
              'generate-icons.html'
            ];
            const iconFiles = fileName.match(/\.(png|ico|svg)$/);
            const fontFiles = fileName.match(/\.(ttf|woff|woff2)$/);
            
            return pwaFiles.includes(fileName) || iconFiles || fontFiles;
          },
        },
      ],
    }),
    new webpack.DefinePlugin({
      __DEV__: JSON.stringify(false),
      "process.env.NODE_ENV": JSON.stringify("production"),
    }),
    ...(process.env.ANALYZE
      ? [
          new BundleAnalyzerPlugin({
            analyzerMode: "server",
            openAnalyzer: true,
          }),
        ]
      : []),
  ],
  devtool: "source-map",
  mode: "production",
  optimization: {
    minimize: true,
    splitChunks: {
      chunks: "all",
      minSize: 20000,
      maxSize: 244000,
      cacheGroups: {
        default: {
          minChunks: 2,
          priority: -20,
          reuseExistingChunk: true,
        },
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: "vendors",
          priority: -10,
          chunks: "all",
        },
        react: {
          test: /[\\/]node_modules[\\/](react|react-dom|react-native-web)[\\/]/,
          name: "react",
          priority: 20,
          chunks: "all",
        },
        icons: {
          test: /[\\/]node_modules[\\/]react-native-vector-icons[\\/]/,
          name: "icons",
          priority: 15,
          chunks: "all",
        },
      },
    },
    runtimeChunk: {
      name: "runtime",
    },
    usedExports: true,
    sideEffects: false,
  },
  performance: {
    hints: "warning",
    maxEntrypointSize: 512000,
    maxAssetSize: 512000,
  },
  stats: {
    colors: true,
    hash: false,
    version: false,
    timings: true,
    assets: true,
    chunks: false,
    modules: false,
    reasons: false,
    children: false,
    source: false,
    errors: true,
    errorDetails: true,
    warnings: true,
    publicPath: false,
  },
};
