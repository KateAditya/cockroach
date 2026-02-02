import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, MapPin, Send, CheckCircle, Bug } from "lucide-react";
import { motion } from "framer-motion";

export default function Contact() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    subject: "",
    message: ""
  });
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    // Handle form submission here
    console.log("Form submitted:", formData);
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({ name: "", email: "", subject: "", message: "" });
    }, 3000);
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const contactInfo = [
    {
      icon: Mail,
      title: "Email",
      content: "support@killmax.com",
      link: "mailto:support@killmax.com",
      color: "from-red-600/20 to-zinc-900/10"
    },
    {
      icon: Phone,
      title: "Phone",
      content: "+1 (234) 567-890",
      link: "tel:+1234567890",
      color: "from-zinc-800 to-zinc-900/10"
    },
    {
      icon: MapPin,
      title: "Headquarters",
      content: "Global Pest Control Plaza, Industrial Area, World",
      link: "#",
      color: "from-red-900/20 to-zinc-900/10"
    }
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: "easeOut"
      }
    }
  };

  return (
    <div className="min-h-screen bg-black text-white py-12 md:py-16 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-zinc-800 to-transparent"></div>
      <div className="absolute -left-40 top-1/3 w-96 h-96 bg-red-900/10 rounded-full blur-[100px]"></div>

      <div className="relative max-w-6xl mx-auto px-4 md:px-8">
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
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
            Get In <span className="text-red-600">Touch</span>
          </h1>
          <p className="text-gray-400 text-lg md:text-xl max-w-2xl mx-auto">
            Have an infestation emergency or questions about our formula? Our pest control experts are here to help.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Contact Information */}
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="space-y-6"
          >
            {contactInfo.map((info, index) => {
              const Icon = info.icon;
              return (
                <motion.div
                  key={index}
                  variants={itemVariants}
                  whileHover={{ scale: 1.02, y: -5 }}
                  className="group relative"
                >
                  <div className="absolute inset-0 bg-red-600/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl blur-xl" />
                  <div className="relative p-6 rounded-2xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-sm hover:bg-zinc-900 hover:border-red-900/50 transition-all duration-300">
                    <div className="flex items-start gap-4">
                      <motion.div
                        whileHover={{ rotate: 360, scale: 1.1 }}
                        transition={{ duration: 0.6 }}
                        className={`flex items-center justify-center w-14 h-14 rounded-xl bg-gradient-to-br ${info.color} shadow-lg flex-shrink-0 border border-zinc-800`}
                      >
                        <Icon className="h-7 w-7 text-red-600" />
                      </motion.div>
                      <div className="flex-1">
                        <h3 className="font-bold text-lg mb-1 text-white group-hover:text-red-600 transition-colors">
                          {info.title}
                        </h3>
                        <a
                          href={info.link}
                          className="text-gray-400 hover:text-red-500 transition-colors block text-sm"
                        >
                          {info.content}
                        </a>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Contact Form */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-2"
          >
            <motion.div
              className="relative p-8 md:p-10 rounded-3xl border border-zinc-800 bg-zinc-900/50 backdrop-blur-xl shadow-2xl overflow-hidden"
            >
              <div className="absolute -right-20 -top-20 w-40 h-40 bg-red-600/5 rounded-full blur-3xl" />

              {isSubmitted ? (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ type: "spring", stiffness: 200 }}
                  className="text-center py-12 relative z-10"
                >
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                  >
                    <CheckCircle className="h-20 w-20 text-red-600 mx-auto mb-6" />
                  </motion.div>
                  <motion.h3
                    className="text-3xl font-bold mb-3"
                  >
                    Message Sent!
                  </motion.h3>
                  <motion.p
                    className="text-gray-400 text-lg"
                  >
                    Our elimination experts will contact you within 24 hours.
                  </motion.p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name" className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                        Full Name
                      </Label>
                      <Input
                        id="name"
                        name="name"
                        type="text"
                        required
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="John Doe"
                        className="h-12 bg-black border-zinc-800 focus:border-red-600 focus:ring-red-600 transition-all rounded-xl"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email" className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                        Email Address
                      </Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="john@example.com"
                        className="h-12 bg-black border-zinc-800 focus:border-red-600 focus:ring-red-600 transition-all rounded-xl"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject" className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                      Subject
                    </Label>
                    <Input
                      id="subject"
                      name="subject"
                      type="text"
                      required
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="Infestation Help / Bulk Inquiry"
                      className="h-12 bg-black border-zinc-800 focus:border-red-600 focus:ring-red-600 transition-all rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message" className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                      Message
                    </Label>
                    <Textarea
                      id="message"
                      name="message"
                      required
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Describe your situation..."
                      rows={6}
                      className="bg-black border-zinc-800 focus:border-red-600 focus:ring-red-600 transition-all rounded-xl resize-none"
                    />
                  </div>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full group text-lg h-14 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest transition-all rounded-xl shadow-lg shadow-red-900/20"
                  >
                    Eliminate Issues
                    <Send className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
                  </Button>
                </form>
              )}
            </motion.div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
