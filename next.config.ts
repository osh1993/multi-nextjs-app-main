import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 성능 최적화 설정
  compress: true, // Gzip 압축 활성화
  poweredByHeader: false, // X-Powered-By 헤더 제거 (보안)

  // 실험적 기능 활성화
  experimental: {
    optimizePackageImports: ['lucide-react', '@radix-ui/react-icons'], // 패키지 import 최적화
  },

  // 번들 분석 (필요시 주석 해제)
  // webpack: (config, { isServer }) => {
  //   if (!isServer) {
  //     config.resolve.fallback = {
  //       ...config.resolve.fallback,
  //       fs: false,
  //     };
  //   }
  //   return config;
  // },
};

export default nextConfig;
