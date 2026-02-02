import { Link } from "wouter";
import { useMemo, useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import {
  ArrowRight,
  Star,
  Play,
  RotateCcw,
  Pause,
  CheckCircle2,
  ShieldCheck,
  Zap,
  Clock,
  Bug,
  Truck,
  MapPin,
  ShoppingBag as ShoppingBagIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/utils";
import { useCart } from "@/contexts/CartContext";

export default function Home() {
  const { data: projects = [] } = useQuery({
    queryKey: ["/api/projects"],
  });

  const { addToCart, isAddingToCart } = useCart();
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedQuantityIndex, setSelectedQuantityIndex] = useState(0);

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause();
      } else {
        videoRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const restartVideo = () => {
    if (videoRef.current) {
      videoRef.current.currentTime = 0;
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  // Get the "Featured" product
  const featuredProduct = useMemo(() => {
    return projects.length > 0 ? projects[0] : null;
  }, [projects]);

  const handleAddToCart = () => {
    if (!featuredProduct) return;

    // Use the first quantity option as default if available
    // Use the first quantity option as default if available
    const quantityOption = featuredProduct.quantities?.[selectedQuantityIndex] || {
      value: 1,
      unit: "unit",
      price: featuredProduct.price,
      sufficientFor: "Single Use"
    };

    addToCart({
      projectId: featuredProduct.id,
      project: featuredProduct,
      quantityOption: quantityOption,
      selectedAddons: [],
      quantity: quantity
    });
  };

  return (
    <div className="min-h-screen bg-black overflow-x-hidden text-gray-100 font-sans selection:bg-red-500/30">

      {/* SECTION 1: VIDEO HERO "How to Use" */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden">
        {/* Background Video Content */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/20 z-10" />

          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover opacity-60 scale-105"
          >
            {/* Using a high-quality stock video URL as a placeholder */}
            <source src="https://assets.mixkit.co/videos/preview/mixkit-futuristic-technology-particle-abstract-background-40733-large.mp4" type="video/mp4" />
          </video>

          {/* Grid Pattern overlay */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:32px_32px] z-[5]"></div>
        </div>

        <div className="relative z-20 max-w-7xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
          >
            <Badge variant="outline" className="mb-6 border-red-500/50 text-red-500 px-4 py-1.5 text-sm uppercase tracking-widest backdrop-blur-md">
              Tutorial & Guide
            </Badge>
            <h1 className="text-5xl md:text-7xl lg:text-9xl font-black text-white mb-8 tracking-tighter">
              HOW TO USE <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-b from-red-500 to-red-900 drop-shadow-[0_0_30px_rgba(220,38,38,0.3)]">
                KILLMAX
              </span>
            </h1>

            <div className="flex flex-col items-center gap-8">
              <div className="flex items-center gap-6">
                {/* Play/Pause Button */}
                <div className="relative group cursor-pointer" onClick={togglePlay}>
                  <div className="absolute inset-0 bg-red-600 rounded-full blur-xl opacity-20 group-hover:opacity-60 transition-opacity duration-500 animate-pulse"></div>
                  <Button
                    size="lg"
                    className="relative h-20 w-20 rounded-full bg-red-600 hover:bg-red-500 text-white border-4 border-black/50 shadow-2xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110"
                  >
                    {isPlaying ? <Pause className="h-8 w-8" /> : <Play className="h-8 w-8 fill-current ml-1" />}
                  </Button>
                </div>

                {/* Replay Button */}
                <div className="relative group cursor-pointer" onClick={restartVideo}>
                  <Button
                    variant="outline"
                    className="h-14 w-14 rounded-full border-white/20 hover:border-white/50 bg-black/40 backdrop-blur-md text-white transition-all hover:rotate-[-45deg]"
                  >
                    <RotateCcw className="h-6 w-6" />
                  </Button>
                </div>
              </div>

              <p className="text-sm text-gray-500 font-medium tracking-wide uppercase flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-red-600 animate-ping"></span>
                Now Playing: Application Masterclass
              </p>
            </div>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.div
          className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 text-gray-500 flex flex-col items-center gap-2"
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <span className="text-xs uppercase tracking-widest">Scroll</span>
          <ArrowRight className="h-4 w-4 rotate-90" />
        </motion.div>
      </section>


      {/* SECTION 2: SINGLE PRODUCT SPOTLIGHT */}
      <section className="py-24 md:py-32 bg-zinc-950 relative border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-center">

            {/* Left: Product Details */}
            <motion.div
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8 }}
              className="order-2 lg:order-1"
            >
              <h2 className="text-red-500 font-bold tracking-widest uppercase mb-2 text-sm">COCKROACHKILLER.ONLINE</h2>
              <h3 className="text-4xl md:text-5xl font-bold text-white mb-2 leading-tight">
                {featuredProduct ? featuredProduct.title : "Cockroach Killer Powder"}
              </h3>

              <div className="flex items-center gap-4 mb-6">
                <div className="flex text-yellow-500">
                  {[...Array(5)].map((_, i) => <Star key={i} className="h-5 w-5 fill-current" />)}
                </div>
                <span className="text-gray-400 text-sm">(2,458 Verified Reviews)</span>
              </div>

              {/* Price Display - High Priority */}
              <div className="mb-8">
                <div className="flex items-baseline gap-3">
                  <span className="text-4xl font-normal text-white tracking-tight">
                    {featuredProduct
                      ? formatCurrency(
                        (featuredProduct.quantities?.[selectedQuantityIndex]?.price || featuredProduct.price) *
                        (1 - (featuredProduct.discount || 0) / 100)
                      )
                      : "Rs. 599.00"}
                  </span>
                  {featuredProduct?.discount > 0 && (
                    <span className="text-lg text-zinc-600 line-through font-medium">
                      {formatCurrency(featuredProduct.quantities?.[selectedQuantityIndex]?.price || featuredProduct.price)}
                    </span>
                  )}
                </div>
              </div>


              {/* 1. Size / Option (Labeled as Size) */}
              {featuredProduct?.quantities && featuredProduct.quantities.length > 0 && (
                <div className="mb-6">
                  <p className="text-gray-400 mb-3 text-lg">Size</p>
                  <div className="flex flex-wrap gap-3">
                    {featuredProduct.quantities.map((qty, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedQuantityIndex(index)}
                        className={`
                              px-6 py-2 rounded-full text-sm font-medium transition-all border
                              ${selectedQuantityIndex === index
                            ? "bg-red-600 border-red-600 text-white shadow-[0_0_15px_rgba(220,38,38,0.5)]" // Red filled
                            : "bg-transparent border-zinc-700 text-gray-400 hover:border-red-500 hover:text-white"}
                            `}
                      >
                        {/* Use sufficientFor if available for "1 BHK" look, else value */}
                        {qty.sufficientFor ? qty.sufficientFor : `${qty.value} ${qty.unit}`}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* 2. Quantity Selector (Pill Shape) */}
              <div className="mb-8">
                <p className="text-gray-400 mb-3 text-lg">Quantity</p>
                <div className="flex items-center w-40 border border-zinc-700 rounded-full py-1 px-2 bg-black/50">
                  <button
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white transition-colors text-xl"
                    disabled={quantity <= 1}
                  >
                    -
                  </button>
                  <div className="flex-1 text-center font-bold text-lg text-white">
                    {quantity}
                  </div>
                  <button
                    onClick={() => setQuantity(Math.min(99, quantity + 1))}
                    className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-white transition-colors text-xl"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col gap-4 mb-12 max-w-md">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full border-zinc-700 text-white hover:bg-zinc-800 hover:text-white h-12 text-lg rounded-full uppercase tracking-wide bg-transparent transition-all"
                  onClick={handleAddToCart}
                  disabled={isAddingToCart}
                >
                  {isAddingToCart ? "Adding..." : "Add to cart"}
                </Button>

                <Link href={featuredProduct ? `/checkout/${featuredProduct.id}?qty=${quantity}&opt=${selectedQuantityIndex}` : "/projects"} className="w-full">
                  <Button size="lg" className="w-full bg-red-600 hover:bg-red-700 text-white h-14 text-lg rounded-full shadow-lg shadow-red-900/20 flex items-center justify-center gap-2 uppercase tracking-wide transition-all hover:scale-105">
                    BUY NOW
                    {/* Simple Payment Icons Placeholder if needed, or just arrow */}
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </Link>
              </div>

              {/* Delivery Timeline */}
              <div className="py-6 max-w-md">
                <div className="relative flex justify-between items-center px-4">
                  {/* Line */}
                  <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-gray-800 -z-10 -translate-y-1/2" />

                  {/* Steps */}
                  <div className="flex flex-col items-center gap-2 bg-zinc-950 px-2">
                    <div className="w-12 h-12 rounded-full bg-black border border-zinc-800 text-white flex items-center justify-center shadow-lg">
                      <ShoppingBagIcon className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold text-gray-400">Ordered</span>
                  </div>

                  <div className="flex flex-col items-center gap-2 bg-zinc-950 px-2">
                    <div className="w-12 h-12 rounded-full bg-black border border-zinc-800 text-white flex items-center justify-center shadow-lg">
                      <Truck className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold text-gray-400">Order Ready</span>
                  </div>

                  <div className="flex flex-col items-center gap-2 bg-zinc-950 px-2">
                    <div className="w-12 h-12 rounded-full bg-black border border-zinc-800 text-white flex items-center justify-center shadow-lg">
                      <MapPin className="h-5 w-5" />
                    </div>
                    <span className="text-xs font-semibold text-gray-400">Delivered</span>
                  </div>
                </div>
              </div>

            </motion.div>

            {/* Right: Product Image (Smaller) */}
            <motion.div
              initial={{ opacity: 0, x: 50 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, delay: 0.2 }}
              className="relative group order-1 lg:order-2 flex justify-center lg:justify-end"
            >
              <div className="relative w-[200px] h-[300px]">
                <div className="absolute inset-0 bg-gradient-to-tr from-red-900/20 to-transparent rounded-3xl blur-2xl group-hover:bg-red-900/30 transition-colors duration-500" />
                <div className="relative bg-zinc-900/50 border border-zinc-800 rounded-2xl p-4 backdrop-blur-sm overflow-hidden flex items-center justify-center w-full h-full shadow-2xl">
                  {featuredProduct ? (
                    <img
                      src={featuredProduct.imageUrl || "/hero_cockroach_gel.png"}
                      alt={featuredProduct.title}
                      className="w-full h-full object-contain drop-shadow-[0_0_30px_rgba(220,38,38,0.2)] group-hover:scale-105 transition-transform duration-700 ease-out"
                    />
                  ) : (
                    <div className="text-center p-8">
                      <Bug className="h-24 w-24 text-zinc-800 mx-auto mb-4" />
                      <p className="text-zinc-600">Loading Product...</p>
                    </div>
                  )}

                  {/* Floating Badge */}
                  <div className="absolute top-4 right-4 z-10">
                    <Badge className="bg-white text-black font-bold text-xs px-2 py-1 hover:bg-white shadow-lg">
                      #1 BEST SELLER
                    </Badge>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>


      {/* SECTION 3: EFFECTIVENESS SHOWCASE */}
      <section className="py-24 md:py-32 bg-black relative overflow-hidden">
        {/* Decorative background elements */}
        <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent"></div>
        <div className="absolute -left-40 top-1/3 w-96 h-96 bg-red-900/10 rounded-full blur-[100px]"></div>

        <div className="max-w-7xl mx-auto px-4 md:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">
              Why KILLMAX is <span className="text-red-600">Different</span>
            </h2>
            <p className="text-gray-400 text-lg">
              Unlike sprays that only kill on contact, our formula uses a domino effect to wipe out the entire nest.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Feature 1 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
            >
              <Card className="bg-zinc-900/30 border border-zinc-800 hover:border-red-900/50 transition-colors duration-300 h-full backdrop-blur-sm">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-6 text-red-500 shadow-inner">
                    <Zap className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-4">Domino Effect</h3>
                  <p className="text-gray-400 leading-relaxed">
                    One contaminated cockroach returns to the nest and eliminates up to 50 others through contact.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Feature 2 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
            >
              <Card className="bg-zinc-900/30 border border-zinc-800 hover:border-red-900/50 transition-colors duration-300 h-full backdrop-blur-sm">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-6 text-red-500 shadow-inner">
                    <Clock className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-4">6 Months Protection</h3>
                  <p className="text-gray-400 leading-relaxed">
                    Remains active and attractive to pests for up to 6 months after a single application.
                  </p>
                </CardContent>
              </Card>
            </motion.div>

            {/* Feature 3 */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <Card className="bg-zinc-900/30 border border-zinc-800 hover:border-red-900/50 transition-colors duration-300 h-full backdrop-blur-sm">
                <CardContent className="p-8 text-center">
                  <div className="w-16 h-16 bg-zinc-800 rounded-2xl flex items-center justify-center mx-auto mb-6 text-red-500 shadow-inner">
                    <ShieldCheck className="h-8 w-8" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-4">Safe for Home</h3>
                  <p className="text-gray-400 leading-relaxed">
                    Targeted gel application ensures safety for pets and children when used as directed.
                  </p>
                </CardContent>
              </Card>
            </motion.div>
          </div>

          <div className="mt-20 text-center">
            <Link href="/projects">
              <span className="inline-flex items-center gap-2 text-gray-400 hover:text-white transition-colors cursor-pointer text-sm font-medium tracking-widest uppercase border-b border-transparent hover:border-red-500 pb-1">
                View All Products <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-24 md:py-32 bg-zinc-950 border-t border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <div className="text-center mb-20">
            <h2 className="text-3xl md:text-5xl font-bold mb-6 text-white" data-testid="text-how-title">
              How It Works
            </h2>
            <p className="text-gray-400 text-lg max-w-2xl mx-auto" data-testid="text-how-subtitle">
              Simple steps to achieve a pest-free environment with KILLMAX.
            </p>
          </div>

          <div className="space-y-24 md:space-y-32">
            {/* Step 1: Text left, Image right */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex flex-col md:flex-row items-center gap-12 md:gap-20"
            >
              <div className="md:w-1/2 text-center md:text-left">
                <Badge className="bg-red-900/30 text-red-500 border-red-900/50 mb-4">Step 01</Badge>
                <h3 className="text-3xl font-bold mb-6 text-white">Identify & Prepare</h3>
                <p className="text-gray-400 text-lg mb-6">
                  Locate areas of activity—usually dark, moist corners or behind appliances. Ensure surfaces are dry and free of other food sources.
                </p>
                <ul className="text-gray-500 space-y-3 text-left inline-block md:block">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-red-600" /> Check kitchen cabinets</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-red-600" /> Inspect bathroom plumbing</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-red-600" /> Clear away crumbs</li>
                </ul>
              </div>
              <div className="md:w-1/2 group">
                <div className="relative">
                  <div className="absolute -inset-4 bg-red-900/10 rounded-3xl blur-2xl group-hover:bg-red-900/20 transition-colors duration-500"></div>
                  <img
                    src="/step_1.png"
                    alt="Preparation"
                    className="relative rounded-2xl shadow-2xl border border-zinc-800 grayscale hover:grayscale-0 transition-all duration-700 w-full object-cover"
                  />
                </div>
              </div>
            </motion.div>

            {/* Step 2: Image left, Text right */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              className="flex flex-col md:flex-row-reverse items-center gap-12 md:gap-20"
            >
              <div className="md:w-1/2 text-center md:text-left">
                <Badge className="bg-red-900/30 text-red-500 border-red-900/50 mb-4">Step 02</Badge>
                <h3 className="text-3xl font-bold mb-6 text-white">Targeted Application</h3>
                <p className="text-gray-400 text-lg mb-6">
                  Apply pea-sized dots of KILLMAX Gel in corners, cracks, and crevices. Avoid applying in areas where you use sprays.
                </p>
                <ul className="text-gray-500 space-y-3 text-left inline-block md:block">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-red-600" /> Apply in hinges</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-red-600" /> Spot apply under sinks</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-red-600" /> Use sparingly but widely</li>
                </ul>
              </div>
              <div className="md:w-1/2 group">
                <div className="relative">
                  <div className="absolute -inset-4 bg-red-900/10 rounded-3xl blur-2xl group-hover:bg-red-900/20 transition-colors duration-500"></div>
                  <img
                    src="/step_2.png"
                    alt="Application"
                    className="relative rounded-2xl shadow-2xl border border-zinc-800 grayscale hover:grayscale-0 transition-all duration-700 w-full object-cover"
                  />
                </div>
              </div>
            </motion.div>

            {/* Step 3: Text left, Image right */}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex flex-col md:flex-row items-center gap-12 md:gap-20"
            >
              <div className="md:w-1/2 text-center md:text-left">
                <Badge className="bg-red-900/30 text-red-500 border-red-900/50 mb-4">Step 03</Badge>
                <h3 className="text-3xl font-bold mb-6 text-white">Elimination & Monitoring</h3>
                <p className="text-gray-400 text-lg mb-6">
                  Roaches eat the gel and return to the nest. You'll see results within 24 hours. Reapply every 3 months for continued protection.
                </p>
                <ul className="text-gray-500 space-y-3 text-left inline-block md:block">
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-red-600" /> Total nest destruction</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-red-600" /> Odorless solution</li>
                  <li className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-red-600" /> Long-lasting barriers</li>
                </ul>
              </div>
              <div className="md:w-1/2 group">
                <div className="relative">
                  <div className="absolute -inset-4 bg-red-900/10 rounded-3xl blur-2xl group-hover:bg-red-900/20 transition-colors duration-500"></div>
                  <img
                    src="/step_3.png"
                    alt="Results"
                    className="relative rounded-2xl shadow-2xl border border-zinc-800 grayscale hover:grayscale-0 transition-all duration-700 w-full object-cover"
                  />
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

    </div>
  );
}

