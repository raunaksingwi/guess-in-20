const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const CopyWebpackPlugin = require("copy-webpack-plugin");
const webpack = require("webpack");

const isDevelopment = process.env.NODE_ENV !== "production";

module.exports = {
  entry: "./src/index.tsx",
  output: {
    path: path.resolve(__dirname, "dist"),
    filename: isDevelopment ? "[name].js" : "[name].[contenthash].js",
    chunkFilename: isDevelopment
      ? "[name].chunk.js"
      : "[name].[contenthash].chunk.js",
    publicPath: "/",
    clean: true, // Clean the output directory before emit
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
            cacheCompression: false,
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
      minify: isDevelopment
        ? false
        : {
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
      __DEV__: JSON.stringify(isDevelopment),
      "process.env.NODE_ENV": JSON.stringify(
        process.env.NODE_ENV || "development"
      ),
    }),
  ],
  devServer: {
    static: [
      {
        directory: path.join(__dirname, "public"),
        publicPath: "/",
      },
    ],
    compress: true,
    port: process.env.PORT || 3000,
    historyApiFallback: true,
    hot: true,
    open: false,
    client: {
      overlay: {
        errors: true,
        warnings: false,
      },
    },
    devMiddleware: {
      stats: "minimal",
    },
  },
  devtool: isDevelopment ? "eval-source-map" : "source-map",
  mode: isDevelopment ? "development" : "production",
  optimization: {
    minimize: !isDevelopment,
    splitChunks: {
      chunks: "all",
      cacheGroups: {
        vendor: {
          test: /[\\/]node_modules[\\/]/,
          name: "vendors",
          chunks: "all",
        },
        react: {
          test: /[\\/]node_modules[\\/](react|react-dom|react-native-web)[\\/]/,
          name: "react",
          chunks: "all",
        },
      },
    },
    runtimeChunk: {
      name: "runtime",
    },
  },
  performance: {
    hints: isDevelopment ? false : "warning",
    maxEntrypointSize: 512000,
    maxAssetSize: 512000,
  },
  stats: {
    errorDetails: true,
    children: false,
    modules: false,
  },
};
