import { FileText, CheckCircle, XCircle, AlertCircle } from "lucide-react";

export default function TermsConditions() {
  const sections = [
    {
      icon: FileText,
      title: "Acceptance of Terms",
      content: [
        "By purchasing products from KILLMAX, you accept and agree to be bound by the terms and provisions of this agreement.",
        "Our products are intended for pest control purposes as described. Misuse of the product is strictly prohibited."
      ]
    },
    {
      icon: CheckCircle,
      title: "Product Use & Safety",
      content: [
        "Users must follow all safety instructions provided on the packaging and valid product documentation.",
        "KILLMAX is not liable for damages resulting from improper application, storage, or handling of our cockroach paste.",
        "Keep all products out of reach of children and pets unless formulated and explicitly labeled as safe for such environments."
      ]
    },
    {
      icon: XCircle,
      title: "Prohibited Acts",
      content: [
        "You may not resell our products on third-party platforms without explicit written consent.",
        "You may not copy or reproduce our branding, packaging design, or marketing materials.",
        "You may not use our website to transmit malicious code or interfere with our business operations."
      ]
    },
    {
      icon: AlertCircle,
      title: "Refund & Return Policy",
      content: [
        "We offer a satisfaction guarantee. If the product arrives damaged or is ineffective, please contact us within 14 days.",
        "Returns must be in original packaging. Used gel tubes cannot be returned for hygiene and safety reasons.",
        "Refunds will be processed to the original payment method within 5-7 business days after approval."
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-black text-white py-12 md:py-16">
      <div className="max-w-4xl mx-auto px-4 md:px-8">
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4 text-red-500">Terms and Conditions</h1>
          <p className="text-gray-400">
            Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        <div className="prose prose-invert max-w-none">
          <p className="text-lg text-gray-300 mb-8">
            Please read these Terms and Conditions carefully before purchasing from KILLMAX.
            By purchasing our effective cockroach elimination solutions, you agree to these terms.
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
              If you have any questions about these Terms and Conditions, please contact us:
            </p>
            <ul className="space-y-2 text-gray-400">
              <li>Email: legal@killmax.com</li>
              <li>Phone: +1 (234) 567-890</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

