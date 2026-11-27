import Link from "next/link";
const categories = ["Global News", "Travel", "Country Guides", "Technology", "Business", "Lifestyle", "Blogs"];
export default function CategoriesPage() { return <main className="mx-auto max-w-7xl px-5 py-16"><h1 className="text-5xl font-black">Categories</h1><div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{categories.map((name) => <Link className="border border-slate-200 bg-white p-6 text-xl font-bold hover:border-sky-700" href={`/category/${name.toLowerCase().replaceAll(" ", "-")}`} key={name}>{name}</Link>)}</div></main>; }
