import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-[820px] px-4 py-12">
      <h1 className="mb-3 text-3xl font-bold">Page not found</h1>
      <p className="mb-4">The page you are looking for does not exist or has moved.</p>
      <p className="flex flex-wrap gap-3">
        <Link href="/" className="btn btn-primary">Go to home</Link>
        <Link href="/shop/" className="btn btn-outline">Browse the shop</Link>
      </p>
    </div>
  );
}
