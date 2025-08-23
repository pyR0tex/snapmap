import { Button } from '@heroui/button';
import { Snippet } from '@heroui/snippet';
import { Code } from '@heroui/code';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-2xl font-bold text-center mb-8">HeroUI Button Test</h1>
      <div className="max-w-md mx-auto space-y-4">
        <Button>Default Button</Button>
        <Button color="primary">Primary Button</Button>
        <Button color="secondary">Secondary Button</Button>
      </div>
      <Snippet hideCopyButton hideSymbol variant="bordered">
        <span>
          Get started by editing <Code color="primary">app/page.tsx</Code>
        </span>
      </Snippet>
    </div>
  );
}
