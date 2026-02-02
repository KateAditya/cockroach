import { Shield, Target, Award, Bug, Zap } from "lucide-react";
import { motion } from "framer-motion";

export default function About() {
  const values = [
    {
      icon: Target,
      title: "Our Mission",
      description: "To eradicate pest problems worldwide by providing industrial-strength, safe, and effective cockroach elimination solutions to every home and business."
    },
    {
      icon: Award,
      title: "Scientific Excellence",
      description: "Our formula is the result of years of entomological research, designed to exploit cockroach biology for maximum efficacy using the domino effect."
    },
    {
      icon: Shield,
      title: "Safety First",
      description: "We are committed to providing solutions that are powerful against pests but designed with residential safety in mind when used as directed."
    },
    {
      icon: Zap,
      title: "Instant Impact",
      description: "We believe in results you can see. KILLMAX starts working within hours, disrupting nesting cycles to provide a truly cockroach-free environment."
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white py-12 md:py-16 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent"></div>
      <div className="absolute -left-40 top-1/3 w-96 h-96 bg-red-900/10 rounded-full blur-[100px]"></div>
      <div className="absolute -right-40 bottom-1/4 w-96 h-96 bg-red-900/5 rounded-full blur-[120px]"></div>

      <div className="relative max-w-4xl mx-auto px-4 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-block mb-4"
          >
            <Bug className="h-10 w-10 text-red-600" />
          </motion.div>
          <h1 className="text-4xl md:text-6xl font-black mb-4 tracking-tighter">
            About <span className="text-red-600">KILLMAX</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl font-medium uppercase tracking-[0.2em]">
            The Science of Elimination
          </p>
        </motion.div>

        <div className="space-y-12">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="p-8 rounded-2xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm"
          >
            <h2 className="text-3xl font-bold mb-6 text-white">
              Who We Are
            </h2>
            <p className="text-gray-300 mb-4 text-lg leading-relaxed">
              KILLMAX is the industry leader in high-performance pest control technology. Developed in professional laboratories,
              our products bring commercial-grade cockroach elimination power to the general consumer.
            </p>
            <p className="text-gray-300 text-lg leading-relaxed">
              Founded on the belief that everyone deserves a clean, pest-free living space, we have helped thousands
              of households reclaim their homes from infestations. Our proprietary attractant and active formula
              make us the #1 choice for guaranteed results.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {values.map((value, index) => {
              const Icon = value.icon;
              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  className="p-8 rounded-2xl border border-zinc-800 bg-zinc-900/30 hover:border-red-900/50 transition-colors"
                >
                  <div className="flex items-center gap-4 mb-4">
                    <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-red-900/20">
                      <Icon className="h-6 w-6 text-red-600" />
                    </div>
                    <h3 className="text-xl font-bold text-white">{value.title}</h3>
                  </div>
                  <p className="text-gray-400 leading-relaxed">{value.description}</p>
                </motion.div>
              );
            })}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="p-8 rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900/80 to-black text-center"
          >
            <h2 className="text-3xl font-bold mb-6 text-white">
              Our Commitment
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
              {[
                "100% Guaranteed Colony Elimination",
                "Odorless & Non-Staining Formula",
                "Long-Lasting 6-Month Barrier",
                "Industrial Strength Made Simple",
                "Professional Customer Support",
                "Fast & Secure Global Shipping"
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-3 text-gray-300">
                  <div className="h-1.5 w-1.5 rounded-full bg-red-600" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

