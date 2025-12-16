import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { FileQuestion, Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex items-center justify-center min-h-[calc(100vh-4rem)]">
      <Card className="w-full max-w-lg text-center">
        <CardHeader>
          <div className="flex justify-center mb-4">
            <FileQuestion className="h-24 w-24 text-muted-foreground" />
          </div>
          <CardTitle className="text-3xl">404 - 페이지를 찾을 수 없습니다</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-muted-foreground">
            요청하신 페이지가 존재하지 않거나 이동되었습니다.
          </p>
          <div className="text-sm text-muted-foreground">
            <p className="font-semibold mb-2">다음 페이지를 방문해보세요:</p>
            <ul className="space-y-1">
              <li>대시보드로 돌아가기</li>
              <li>견적서 목록 확인하기</li>
              <li>새로운 견적서 만들기</li>
            </ul>
          </div>
        </CardContent>
        <CardFooter className="flex gap-2">
          <Link href="/" className="flex-1">
            <Button variant="default" className="w-full">
              <Home className="h-4 w-4 mr-2" />
              홈으로
            </Button>
          </Link>
          <Link href="/invoices" className="flex-1">
            <Button variant="outline" className="w-full">
              <ArrowLeft className="h-4 w-4 mr-2" />
              견적서 목록
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
