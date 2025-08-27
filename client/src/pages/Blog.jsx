// src/pages/Blog.js
import {
  IoCalendarOutline,
  IoBookOutline,
  IoPencilOutline,
} from "react-icons/io5";
import Container from "../components/Container";
import Breadcrumbs from "../components/Breadcrumbs";

const Blog = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Container className="py-8">
        <Breadcrumbs currentPage="Blog" />

        <div className="max-w-4xl mx-auto text-center">
          {/* Coming Soon Header */}
          <div className="mb-12">
            <div className="inline-flex items-center justify-center w-24 h-24 bg-pink-600 rounded-full mb-6">
              <IoBookOutline className="w-12 h-12 text-white" />
            </div>
            <h1 className="text-5xl font-bold text-gray-900 mb-4">Rossy Hair Blog — Coming Soon</h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              We&apos;re working on a hub for wig care, styling guides, product reviews, and beauty inspiration. Stay tuned!
            </p>
          </div>

          {/* Features Preview */}
          <div className="grid md:grid-cols-3 gap-8 mb-12">
            <div className="bg-white rounded-lg p-6 shadow-md">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-50 rounded-full mb-4">
                <IoPencilOutline className="w-8 h-8 text-pink-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Wig Care</h3>
              <p className="text-gray-600">Tips to keep your wig soft, tangle-free, and long-lasting.....</p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-50 rounded-full mb-4">
                <IoCalendarOutline className="w-8 h-8 text-pink-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Styling Tutorials</h3>
              <p className="text-gray-600">Step-by-step guides for everyday looks and special events.</p>
            </div>

            <div className="bg-white rounded-lg p-6 shadow-md">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-pink-50 rounded-full mb-4">
                <IoBookOutline className="w-8 h-8 text-pink-600" />
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Product Reviews</h3>
              <p className="text-gray-600">Honest reviews to help you choose the right pieces.</p>
            </div>
          </div>

          {/* Mock Posts ok*/}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-gray-900 mb-8">What to Expect</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Post */}
              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="h-48 bg-gradient-to-r from-pink-400 to-purple-600"></div>
                <div className="p-6">
                  <div className="flex items-center text-sm text-gray-500 mb-2"><IoCalendarOutline className="w-4 h-4 mr-1" />Coming Soon</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Wig Care: Washing & Storage</h3>
                  <p className="text-gray-600 text-sm">How to wash, condition, and store your wig for maximum lifespan...</p>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="h-48 bg-gradient-to-r from-blue-400 to-teal-600"></div>
                <div className="p-6">
                  <div className="flex items-center text-sm text-gray-500 mb-2"><IoCalendarOutline className="w-4 h-4 mr-1" />Coming Soon</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Choosing the Right Cap Size & Texture</h3>
                  <p className="text-gray-600 text-sm">Find the perfect fit and hair texture for your lifestyle and style goals...</p>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="h-48 bg-gradient-to-r from-yellow-400 to-orange-600"></div>
                <div className="p-6">
                  <div className="flex items-center text-sm text-gray-500 mb-2"><IoCalendarOutline className="w-4 h-4 mr-1" />Coming Soon</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Styling on a Budget</h3>
                  <p className="text-gray-600 text-sm">Affordable tools and techniques to get great results at home...</p>
                </div>
              </div>

              <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="h-48 bg-gradient-to-r from-green-400 to-blue-600"></div>
                <div className="p-6">
                  <div className="flex items-center text-sm text-gray-500 mb-2"><IoCalendarOutline className="w-4 h-4 mr-1" />Coming Soon</div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Expert Styling Tips</h3>
                  <p className="text-gray-600 text-sm">Pro tips from stylists to make your wig look effortlessly natural...</p>
                </div>
              </div>
            </div>
          </div>

          {/* Newsletter */}
          <div className="bg-white rounded-lg shadow-md p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Be the First to Know</h2>
            <p className="text-gray-600 mb-6">Subscribe to our newsletter for blog updates, exclusive promos, and styling tips.</p>
            <div className="flex flex-col sm:flex-row max-w-md mx-auto gap-4">
              <input type="email" placeholder="Enter your email" className="flex-1 px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-600 focus:border-transparent" />
              <button className="bg-pink-600 text-white px-8 py-3 rounded-md hover:bg-pink-700 transition-colors duration-200">Subscribe</button>
            </div>
            <p className="text-sm text-gray-500 mt-4">We respect your privacy. Unsubscribe at any time.</p>
          </div>

          {/* Back to Shop */}
          <div className="mt-12">
            <p className="text-gray-600 mb-4">While you wait, check out our latest wig collections!</p>
            <a href="/shop" className="inline-block bg-pink-600 text-white px-8 py-3 rounded-md hover:bg-pink-700 transition-colors duration-200">Shop Now</a>
          </div>
        </div>
      </Container>
    </div>
  );
};

export default Blog;
