import { Shield, Lock, Eye, FileText } from "lucide-react";

export default function PrivacyPolicy() {
  const sections = [
    {
      icon: FileText,
      title: "Information We Collect",
      content: [
        "We collect information that you provide directly to us, such as when you order KILLMAX products, create an account, or contact our support team.",
        "This may include your name, shipping address, email address, phone number, and payment information.",
        "We automatically collect certain information about your device when you visit our website to improve our store's performance."
      ]
    },
    {
      icon: Lock,
      title: "How We Use Your Information",
      content: [
        "To process and fulfill your orders for KILLMAX cockroach elimination products.",
        "To send you order confirmations, shipping updates, and invoices.",
        "To communicate with you about products, services, offers, and promotions.",
        "To monitor and analyze trends to improve our pesticide solutions and website functionality."
      ]
    },
    {
      icon: Eye,
      title: "Information Sharing",
      content: [
        "We do not sell, trade, or rent your personal information to third parties.",
        "We share shipping details with our logistics partners to deliver your products.",
        "We may disclose your information if required by law or to protect our rights and safety."
      ]
    },
    {
      icon: Shield,
      title: "Data Security",
      content: [
        "We use industry-standard encryption (SSL) to protect your payment and personal data during transmission.",
        "Your payment information is processed securely by our payment gateway partners and is not stored on our servers.",
        "We implement strict access controls to safeguard your personal information."
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-4 md:px-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-red-500">Privacy Policy</h1>
          <p className="text-gray-400">
            Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="prose prose-invert max-w-none">
          <p className="text-lg text-gray-300 mb-8">
            At KILLMAX, we are committed to protecting your privacy. This Privacy Policy explains
            how we collect, use, disclose, and safeguard your information when you visit our website
            and purchase our cockroach control products.
          </p>

          <div className="space-y-8">
            {sections.map((section, index) => {
              const Icon = section.icon;
              return (
                <div key={index} className="border border-zinc-800 rounded-lg p-6 bg-zinc-900/50">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-red-900/20">
                      <Icon className="h-5 w-5 text-red-500" />
                    </div>
                    <h2 className="text-2xl font-semibold text-white">{section.title}</h2>
                  </div>
                  <ul className="space-y-3 list-disc list-inside text-gray-400">
                    {section.content.map((item, itemIndex) => (
                      <li key={itemIndex}>{item}</li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>

          <div className="mt-12 p-6 bg-zinc-900 border border-zinc-800 rounded-lg">
            <h2 className="text-2xl font-semibold mb-4 text-white">Contact Us</h2>
            <p className="text-gray-400 mb-4">
              If you have any questions about this Privacy Policy, please contact us:
            </p>
            <ul className="space-y-2 text-gray-400">
              <li>Email: privacy@killmax.com</li>
              <li>Phone: +1 (234) 567-890</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

