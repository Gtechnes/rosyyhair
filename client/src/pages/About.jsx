// src/pages/About.js
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import Container from "../components/Container";
import { FaUsers, FaGlobe, FaAward, FaHeart } from "react-icons/fa";
import { MdSecurity, MdLocalShipping, MdSupport } from "react-icons/md";

const stats = [
  { number: "50K+", label: "Happy Customers", icon: <FaUsers /> },
  { number: "30+", label: "African Countries Served", icon: <FaGlobe /> },
  { number: "5 Years", label: "Craftsmanship", icon: <FaAward /> },
  { number: "99%", label: "Customer Satisfaction", icon: <FaHeart /> },
];

const values = [
  {
    icon: <MdSecurity />,
    title: "Trust & Quality",
    description:
      "We use premium materials and careful craftsmanship to create natural-looking wigs that last.",
  },
  {
    icon: <MdLocalShipping />,
    title: "Fast Delivery",
    description:
      "Reliable shipping options across Nigeria and selected international routes — timely and trackable.",
  },
  {
    icon: <MdSupport />,
    title: "Customer-First",
    description:
      "Personalized support, easy returns, and styling advice to help you get the look you want.",
  },
];

const About = () => {
  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <section className="bg-gradient-to-r from-pink-600 to-rose-500 text-white py-20">
        <Container>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">About Rossy Hair</h1>
            <p className="text-xl text-pink-100 leading-relaxed">
              Rossy Hair brings premium, natural-looking wigs and hairpieces to confident women across Nigeria and beyond. We combine craftsmanship, quality materials, and styling expertise so you can look and feel your best.
            </p>
          </motion.div>
        </Container>
      </section>

      {/* Stats */}
      <section className="py-16 bg-gray-50">
        <Container>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div key={index} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5, delay: index * 0.1 }} className="text-center">
                <div className="w-16 h-16 bg-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-2xl text-white">{stat.icon}</span>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.number}</div>
                <div className="text-gray-600 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* Story */}
      <section className="py-20">
        <Container>
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Story</h2>
              <div className="space-y-4 text-gray-700 leading-relaxed">
                <p>
                  Founded with the mission to empower women through beauty, Rossy Hair started as a local boutique and has grown into a trusted name for premium wigs and hairpieces. We focus on natural textures, realistic hairlines, and comfortable wear.
                </p>
                <p>
                  Our team partners with experienced wig-makers, stylists, and quality suppliers to bring you pieces that enhance confidence and celebrate individuality.
                </p>
                <p>
                  Whether you want a bold look or subtle enhancement, our collection and styling guides help you find and maintain the perfect wig.
                </p>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="relative">
              <div className="bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl p-8 h-96 flex items-center justify-center">
                <div className="text-center">
                  <div className="w-24 h-24 bg-pink-600 rounded-full flex items-center justify-center mx-auto mb-4">
                    <span className="text-4xl text-white">💁🏽‍♀️</span>
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900">Quality & Comfort</h3>
                  <p className="text-gray-600 mt-2">Designed to feel as natural and comfortable as real hair.</p>
                </div>
              </div>
            </motion.div>
          </div>
        </Container>
      </section>

      {/* Values */}
      <section className="py-20 bg-gray-50">
        <Container>
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Values</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">Committed to quality, trust, and helping you feel confident.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8">
            {values.map((value, index) => (
              <motion.div key={index} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: index * 0.2 }} className="bg-white rounded-2xl p-8 shadow-sm hover:shadow-lg transition-shadow duration-300">
                <div className="w-16 h-16 bg-pink-600 rounded-2xl flex items-center justify-center mb-6">
                  <span className="text-2xl text-white">{value.icon}</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{value.title}</h3>
                <p className="text-gray-600 leading-relaxed">{value.description}</p>
              </motion.div>
            ))}
          </div>
        </Container>
      </section>

      {/* CTA */}
      <section className="py-20 bg-pink-600 text-white">
        <Container>
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="text-center max-w-3xl mx-auto">
            <h2 className="text-3xl font-bold mb-6">Ready to Transform Your Look?</h2>
            <p className="text-pink-100 text-lg mb-8">Shop our curated wig collections or contact our styling team for personalized recommendations.</p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/shop">
                <button className="px-8 py-4 bg-white text-pink-600 rounded-lg hover:bg-gray-100 transition-colors font-semibold">Shop Now</button>
              </Link>
              <Link to="/contact">
                <button className="px-8 py-4 border border-white text-white rounded-lg hover:bg-white hover:text-pink-600 transition-colors font-semibold">Contact Us</button>
              </Link>
            </div>
          </motion.div>
        </Container>
      </section>
    </div>
  );
};

export default About;
