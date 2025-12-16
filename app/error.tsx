'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { AlertCircle, RefreshCw, Home } from 'lucide-react';

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // 오류를 콘솔에 로깅
    console.error('에러 발생:', error);
  }, [error]);

  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
      <Card className="w-full max-w-lg">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertCircle className="h-6 w-6 text-destructive" />
            <CardTitle>오류가 발생했습니다</CardTitle>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            죄송합니다. 요청을 처리하는 중에 문제가 발생했습니다.
          </p>
          {process.env.NODE_ENV === 'development' && (
            <div className="rounded-md bg-muted p-4">
              <p className="text-sm font-mono text-destructive">{error.message}</p>
              {error.digest && (
                <p className="text-xs text-muted-foreground mt-2">오류 ID: {error.digest}</p>
              )}
            </div>
          )}
          <div className="text-sm text-muted-foreground">
            <p className="font-semibold mb-2">다음 단계를 시도해보세요:</p>
            <ul className="list-disc list-inside space-y-1">
              <li>페이지를 새로고침하세요</li>
              <li>Notion API 환경 변수가 올바르게 설정되었는지 확인하세요</li>
              <li>잠시 후 다시 시도하세요</li>
            </ul>
          </div>
        </CardContent>
        <CardFooter className="flex gap-2">
          <Button onClick={reset} variant="default" className="flex-1">
            <RefreshCw className="h-4 w-4 mr-2" />
            다시 시도
          </Button>
          <Link href="/" className="flex-1">
            <Button variant="outline" className="w-full">
              <Home className="h-4 w-4 mr-2" />
              홈으로
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
