import { LinkButton } from "@/components/ui";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <h1 className="text-3xl font-semibold tracking-tight">This page doesn&rsquo;t exist</h1>
      <p className="mt-2 text-muted-foreground">
        The link may be old, or the address mistyped.
      </p>
      <LinkButton href="/" className="mt-6">
        Go to LYFF
      </LinkButton>
    </div>
  );
}
