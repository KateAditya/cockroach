import { Cookie, Info, Settings, ShieldAlert } from "lucide-react";

export default function CookiesPage() {
    const sections = [
        {
            icon: Cookie,
            title: "What Are Cookies",
            content: [
                "Cookies are small text files that are stored on your computer or mobile device when you visit a website.",
                "They are widely used to make websites work more efficiently and provide information to the owners of the site.",
                "Cookies help us understand how you use our site, allowing us to improve your experience."
            ]
        },
        {
            icon: Settings,
            title: "How We Use Cookies",
            content: [
                "Essential Cookies: Necessary for the website to function properly. We use these to remember your login status and cart contents.",
                "Analytics Cookies: Help us understand how visitors interact with the website by collecting and reporting information anonymously.",
                "Marketing Cookies: Used to track visitors across websites to display ads that are relevant and engaging."
            ]
        },
        {
            icon: ShieldAlert,
            title: "Managing Cookies",
            content: [
                "You can control and/or delete cookies as you wish. You can delete all cookies that are already on your computer and you can set most browsers to prevent them from being placed.",
                "If you do this, however, you may have to manually adjust some preferences every time you visit a site and some services and functionalities may not work."
            ]
        },
        {
            icon: Info,
            title: "More Information",
            content: [
                "For more information about cookies and how to manage them, visit allaboutcookies.org.",
                "If you have any questions about our use of cookies, please contact us at support@killmax.com."
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-black text-white py-12 md:py-16">
            <div className="max-w-4xl mx-auto px-4 md:px-8">
                <div className="mb-8">
                    <h1 className="text-3xl md:text-4xl font-bold mb-4 text-red-500">Cookie Policy</h1>
                    <p className="text-gray-400">
                        Last updated: {new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                </div>

                <div className="prose prose-invert max-w-none">
                    <p className="text-lg text-gray-300 mb-8">
                        KILLMAX ("we", "us", or "our") uses cookies to improve your experience on our website.
                        This Cookie Policy explains what cookies are, how we use them, and your choices regarding cookies.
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
                            If you have any questions about this Cookie Policy, please contact us:
                        </p>
                        <ul className="space-y-2 text-gray-400">
                            <li>Email: support@killmax.com</li>
                            <li>Phone: +1 (234) 567-890</li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    );
}
