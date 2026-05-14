import Link from 'next/link';
import { Brain, Twitter, Linkedin, Github, Mail } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 dark:bg-gray-950 text-white transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <div className="flex items-center space-x-2 mb-4">
              <Brain className="h-8 w-8 text-blue-400" />
              <span className="text-xl font-bold">InterviewMate</span>
            </div>
            <p className="text-gray-400 dark:text-gray-500 mb-4 max-w-md">
              Bridging the gap between talent & opportunity through AI-powered interview preparation and recruitment solutions.
            </p>
            <div className="flex space-x-4">
              <Twitter className="h-5 w-5 text-gray-400 dark:text-gray-500 hover:text-blue-400 cursor-pointer transition-colors duration-200" />
              <Linkedin className="h-5 w-5 text-gray-400 dark:text-gray-500 hover:text-blue-400 cursor-pointer transition-colors duration-200" />
              <Github className="h-5 w-5 text-gray-400 dark:text-gray-500 hover:text-blue-400 cursor-pointer transition-colors duration-200" />
              <Mail className="h-5 w-5 text-gray-400 dark:text-gray-500 hover:text-blue-400 cursor-pointer transition-colors duration-200" />
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2">
              <li><Link href="/about" className="text-gray-400 dark:text-gray-500 hover:text-white transition-colors duration-200">About</Link></li>
              <li><Link href="/careers" className="text-gray-400 dark:text-gray-500 hover:text-white transition-colors duration-200">Careers</Link></li>
              <li><Link href="/blog" className="text-gray-400 dark:text-gray-500 hover:text-white transition-colors duration-200">Blog</Link></li>
              <li><Link href="/contact" className="text-gray-400 dark:text-gray-500 hover:text-white transition-colors duration-200">Contact</Link></li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Support</h3>
            <ul className="space-y-2">
              <li><Link href="/help" className="text-gray-400 dark:text-gray-500 hover:text-white transition-colors duration-200">Help Center</Link></li>
              <li><Link href="/privacy" className="text-gray-400 dark:text-gray-500 hover:text-white transition-colors duration-200">Privacy Policy</Link></li>
              <li><Link href="/terms" className="text-gray-400 dark:text-gray-500 hover:text-white transition-colors duration-200">Terms of Service</Link></li>
              <li><Link href="/faq" className="text-gray-400 dark:text-gray-500 hover:text-white transition-colors duration-200">FAQ</Link></li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 dark:border-gray-700 mt-8 pt-8 text-center">
          <p className="text-gray-400 dark:text-gray-500">
            © 2025 InterviewMate. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}