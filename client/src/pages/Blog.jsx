import { Calendar, User, ArrowRight, Tag } from "lucide-react";
import { Link } from "wouter";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default function Blog() {
    const posts = [
        {
            id: 1,
            title: "5 Signs You Have a Cockroach Infestation",
            excerpt: "Spotting a single roach often means there are many more hiding. Learn the early warning signs of an infestation before it gets out of control.",
            date: "October 15, 2025",
            author: "Dr. Pest Control",
            category: "Prevention",
            image: "https://images.unsplash.com/photo-1583795128727-2e1d7463f8e7?auto=format&fit=crop&q=80&w=800"
        },
        {
            id: 2,
            title: "Why Gel Baits Work Better Than Sprays",
            excerpt: "Sprays only kill on contact, but gel baits eliminate the entire colony through the domino effect. Discover the science behind KILLMAX.",
            date: "October 01, 2025",
            author: "Sarah Science",
            category: "Product Guide",
            image: "https://images.unsplash.com/photo-1596773292434-620245642a4a?auto=format&fit=crop&q=80&w=800"
        },
        {
            id: 3,
            title: "How to Pet-Proof Your Pest Control",
            excerpt: "Keeping your home pest-free shouldn't put your furry friends at risk. Here are safe ways to use KILLMAX around pets and children.",
            date: "September 20, 2025",
            author: "Vet Tech",
            category: "Safety",
            image: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&q=80&w=800"
        }
    ];

    return (
        <div className="min-h-screen bg-black text-white">
            {/* Hero Section */}
            <section className="py-20 bg-zinc-950 border-b border-zinc-800">
                <div className="max-w-7xl mx-auto px-4 md:px-8 text-center">
                    <Badge className="mb-4 bg-red-900/30 text-red-500 border-red-900/50 hover:bg-red-900/40">
                        Pest Control Insights
                    </Badge>
                    <h1 className="text-4xl md:text-6xl font-black mb-6">
                        The KILLMAX <span className="text-red-600">Blog</span>
                    </h1>
                    <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                        Expert advice, tips, and news on keeping your home cockroach-free.
                    </p>
                </div>
            </section>

            {/* Blog Grid */}
            <section className="py-16 md:py-24">
                <div className="max-w-7xl mx-auto px-4 md:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {posts.map((post) => (
                            <article key={post.id} className="group bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden hover:border-red-900/50 transition-all duration-300 flex flex-col h-full">
                                {/* Image */}
                                <div className="relative h-48 overflow-hidden">
                                    <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors z-10" />
                                    <img
                                        src={post.image}
                                        alt={post.title}
                                        className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                                    />
                                    <Badge className="absolute top-4 left-4 z-20 bg-black/50 backdrop-blur-md border-zinc-700 text-white">
                                        {post.category}
                                    </Badge>
                                </div>

                                {/* Content */}
                                <div className="p-6 flex-1 flex flex-col">
                                    <div className="flex items-center gap-4 text-xs text-gray-500 mb-4">
                                        <span className="flex items-center gap-1">
                                            <Calendar className="h-3 w-3" /> {post.date}
                                        </span>
                                        <span className="flex items-center gap-1">
                                            <User className="h-3 w-3" /> {post.author}
                                        </span>
                                    </div>

                                    <h2 className="text-xl font-bold mb-3 text-white group-hover:text-red-500 transition-colors line-clamp-2">
                                        {post.title}
                                    </h2>
                                    <p className="text-gray-400 text-sm mb-6 flex-1 line-clamp-3">
                                        {post.excerpt}
                                    </p>

                                    <Button variant="link" className="p-0 h-auto text-red-500 hover:text-red-400 justify-start gap-1 group/btn">
                                        Read Article <ArrowRight className="h-4 w-4 transform group-hover/btn:translate-x-1 transition-transform" />
                                    </Button>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
