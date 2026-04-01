'use client'

import { useState, useEffect } from 'react'

interface Product {
  id: string
  title: string
  description: string
  price: number
  category: string
  emoji: string
  color: string
  seller: string
  rating: number
  sales: number
  badge?: string
}

const MOCK_PRODUCTS: Product[] = [
  {
    id: '1',
    title: 'Complete Web Development Course',
    description: 'Learn HTML, CSS, JavaScript, React, and Node.js from scratch',
    price: 49.99,
    category: 'Course',
    emoji: '📚',
    color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    seller: 'John Dev',
    rating: 4.8,
    sales: 1240,
    badge: '⭐ TRENDING',
  },
  {
    id: '2',
    title: 'E-commerce Website Template',
    description: 'Beautiful and responsive e-commerce template with Next.js',
    price: 29.99,
    category: 'Template',
    emoji: '🛍️',
    color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    seller: 'Design Co',
    rating: 4.9,
    sales: 856,
    badge: '🔥 HOT',
  },
  {
    id: '3',
    title: 'UI Design System',
    description: 'Complete design system with 500+ components',
    price: 79.99,
    category: 'Design',
    emoji: '🎨',
    color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    seller: 'Design Studio',
    rating: 4.7,
    sales: 432,
    badge: '💎 PREMIUM',
  },
  {
    id: '4',
    title: 'Social Media Marketing Guide',
    description: 'Complete guide to boost your social media presence',
    price: 19.99,
    category: 'eBook',
    emoji: '📖',
    color: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    seller: 'Marketing Expert',
    rating: 4.6,
    sales: 2100,
  },
  {
    id: '5',
    title: 'Mobile App Development Kit',
    description: 'React Native starter kit with 50+ screens',
    price: 59.99,
    category: 'Template',
    emoji: '📱',
    color: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    seller: 'App Builders',
    rating: 4.8,
    sales: 654,
  },
  {
    id: '6',
    title: 'AI Prompt Engineering Masterclass',
    description: 'Master ChatGPT and AI tools for productivity',
    price: 39.99,
    category: 'Course',
    emoji: '🤖',
    color: 'linear-gradient(135deg, #ff6e7f 0%, #bfe9ff 100%)',
    seller: 'Tech Educator',
    rating: 4.9,
    sales: 3500,
    badge: '🚀 NEW',
  },
  {
    id: '7',
    title: 'Video Editing Masterclass',
    description: 'Professional video editing with Adobe Premiere Pro',
    price: 69.99,
    category: 'Course',
    emoji: '🎬',
    color: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
    seller: 'Video Pro',
    rating: 4.9,
    sales: 2300,
  },
  {
    id: '8',
    title: '3D Animation Bundle',
    description: 'Complete 3D animation assets and tutorials',
    price: 89.99,
    category: 'Design',
    emoji: '🎥',
    color: 'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)',
    seller: '3D Masters',
    rating: 4.8,
    sales: 890,
  },
]

export default function Home() {
  const [products, setProducts] = useState<Product[]>([])
  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchTerm, setSearchTerm] = useState('')
  const [cart, setCart] = useState<Product[]>([])
  const [showCart, setShowCart] = useState(false)
  const [likedProducts, setLikedProducts] = useState<Set<string>>(new Set())
  const [notification, setNotification] = useState('')
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null)
  const [selectedFeaturedProduct, setSelectedFeaturedProduct] = useState<Product | null>(null)
  const [selectedImageIndex, setSelectedImageIndex] = useState(0)

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await fetch('http://localhost:8000/api/products/')
        if (response.ok) {
          const data = await response.json()
          setProducts(data)
          return
        }
      } catch (error) {
        console.warn('Could not load products from API, using local mock data.', error)
      }
      setProducts(MOCK_PRODUCTS)
    }

    loadProducts()
  }, [])

  const categories = ['All', 'Course', 'Template', 'Design', 'eBook']

  const filteredProducts = products.filter((product) => {
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory
    const matchesSearch = product.title.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const addToCart = (product: Product) => {
    setCart([...cart, product])
    setNotification(`✅ YESSS! "${product.title}" added to cart! 🎉`)
    setTimeout(() => setNotification(''), 2000)
  }

  const removeFromCart = (index: number) => {
    setCart(cart.filter((_, i) => i !== index))
  }

  const toggleLike = (productId: string) => {
    const newLiked = new Set(likedProducts)
    if (newLiked.has(productId)) {
      newLiked.delete(productId)
    } else {
      newLiked.add(productId)
    }
    setLikedProducts(newLiked)
  }

  const cartTotal = cart.reduce((sum, p) => sum + p.price, 0).toFixed(2)

  return (
    <div style={{
      minHeight: '100vh',
      background: '#0a0e27',
      color: '#fff',
      position: 'relative',
      overflow: 'hidden',
      fontFamily: '"Inter", "Segoe UI", sans-serif',
    }}>
      <style>{`
        @keyframes gradientShift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-25px) rotate(5deg); }
        }
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.7; transform: scale(1.1); }
        }
        @keyframes slideIn {
          from { transform: translateX(-100%); opacity: 0; }
          to { transform: translateX(0); opacity: 1; }
        }
        @keyframes bounce {
          0%, 100% { transform: translateY(0) scaleY(1); }
          50% { transform: translateY(-15px) scaleY(0.95); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0) rotate(0deg); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-5px) rotate(-1deg); }
          20%, 40%, 60%, 80% { transform: translateX(5px) rotate(1deg); }
        }
        @keyframes glow {
          0%, 100% { text-shadow: 0 0 10px #00ffff, 0 0 20px #ff00ff; }
          50% { text-shadow: 0 0 20px #00ffff, 0 0 40px #ff00ff, 0 0 60px #00ff00; }
        }
        @keyframes rotate360 {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes flipIn {
          0% { transform: rotateY(90deg); opacity: 0; }
          100% { transform: rotateY(0deg); opacity: 1; }
        }
        .gen-z { animation: glow 2s ease-in-out infinite; }
        .float-anim { animation: float 3s ease-in-out infinite; }
        .bounce-anim { animation: bounce 0.6s ease-in-out; }
        .slide-in { animation: slideIn 0.5s ease-out; }
        .shake-anim { animation: shake 0.5s; }
        .rotate-anim { animation: rotate360 20s linear infinite; }
      `}</style>

      {/* Background particles */}
      <div style={{
        position: 'fixed',
        width: '100%',
        height: '100%',
        top: 0,
        left: 0,
        pointerEvents: 'none',
        zIndex: 0,
      }}>
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: Math.random() * 100 + 20 + 'px',
              height: Math.random() * 100 + 20 + 'px',
              background: `rgba(${Math.random() * 255}, ${Math.random() * 255}, 255, ${Math.random() * 0.1 + 0.05})`,
              borderRadius: '50%',
              left: Math.random() * 100 + '%',
              top: Math.random() * 100 + '%',
              filter: 'blur(40px)',
              animation: `float ${Math.random() * 20 + 10}s ease-in-out infinite`,
            }}
          />
        ))}
      </div>

      {/* Notification */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          background: 'linear-gradient(135deg, #00ffff, #ff00ff)',
          padding: '1.5rem 2.5rem',
          borderRadius: '20px',
          zIndex: 1000,
          animation: 'slideIn 0.5s ease-out, shake 0.5s',
          fontSize: '1.1rem',
          fontWeight: 'bold',
          color: '#000',
          boxShadow: '0 0 30px rgba(0, 255, 255, 0.5)',
          border: '2px solid #ff00ff',
        }}>
          {notification}
        </div>
      )}

      {/* Navigation */}
      <nav style={{
        background: 'rgba(10, 14, 39, 0.8)',
        backdropFilter: 'blur(20px)',
        boxShadow: '0 10px 50px rgba(0, 255, 255, 0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
        borderBottom: '2px solid rgba(0, 255, 255, 0.2)',
      }}>
        <div style={{
          maxWidth: '100%',
          margin: '0 auto',
          padding: '1rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '1rem',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ fontSize: '2.5rem', animation: 'rotate360 20s linear infinite' }}>💎</span>
            <h1 style={{
              fontSize: '2rem',
              fontWeight: '900',
              background: 'linear-gradient(135deg, #00ffff, #ff00ff, #00ff00)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              letterSpacing: '2px',
              textTransform: 'uppercase',
              animation: 'glow 3s ease-in-out infinite',
            }}>
              VENDOZ
            </h1>
          </div>

          <input
            type="text"
            placeholder="🔥 search something fire..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={{
              flex: '1',
              maxWidth: '350px',
              padding: '0.9rem 1.5rem',
              border: '2px solid #00ffff',
              borderRadius: '50px',
              background: 'rgba(0, 255, 255, 0.1)',
              fontSize: '1rem',
              color: '#fff',
              outline: 'none',
              transition: 'all 0.3s ease',
              boxShadow: '0 0 20px rgba(0, 255, 255, 0)',
            }}
            onFocus={(e) => {
              e.currentTarget.style.boxShadow = '0 0 30px rgba(0, 255, 255, 0.5)'
              e.currentTarget.style.borderColor = '#ff00ff'
              e.currentTarget.style.background = 'rgba(0, 255, 255, 0.2)'
            }}
            onBlur={(e) => {
              e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 255, 255, 0)'
              e.currentTarget.style.borderColor = '#00ffff'
              e.currentTarget.style.background = 'rgba(0, 255, 255, 0.1)'
            }}
          />

          <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
            <button 
              onClick={() => setLikedProducts(new Set())}
              style={{
                fontSize: '1.5rem',
                cursor: 'pointer',
                background: 'none',
                border: 'none',
                transition: 'transform 0.3s ease',
                filter: 'drop-shadow(0 0 10px #ff00ff)',
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.3) rotate(20deg)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              title="Wishlist"
            >
              💖 {likedProducts.size > 0 && `${likedProducts.size}`}
            </button>

            <button 
              onClick={() => setShowCart(!showCart)}
              style={{
                fontSize: '1.5rem',
                cursor: 'pointer',
                background: 'none',
                border: 'none',
                position: 'relative',
                transition: 'transform 0.3s ease',
                filter: 'drop-shadow(0 0 10px #00ffff)',
              }}
              onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.3) rotate(-20deg)'}
              onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
              title="Shopping Cart"
            >
              🛍️
              {cart.length > 0 && (
                <span style={{
                  position: 'absolute',
                  top: '-10px',
                  right: '-10px',
                  background: 'linear-gradient(135deg, #ff00ff, #00ffff)',
                  color: '#000',
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '0.8rem',
                  fontWeight: 'bold',
                  animation: 'pulse 1s ease-in-out infinite',
                  border: '2px solid #0a0e27',
                }}>
                  {cart.length}
                </span>
              )}
            </button>

            <button style={{
              padding: '0.8rem 1.8rem',
              background: 'linear-gradient(135deg, #00ffff, #00ff00)',
              color: '#000',
              border: '2px solid #00ffff',
              borderRadius: '50px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '0.95rem',
              transition: 'all 0.3s ease',
              boxShadow: '0 0 20px rgba(0, 255, 255, 0.3)',
              textTransform: 'uppercase',
              letterSpacing: '1px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px) scale(1.05)'
              e.currentTarget.style.boxShadow = '0 0 40px rgba(0, 255, 255, 0.6)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)'
              e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 255, 255, 0.3)'
            }}
            onClick={() => alert('🔓 Sign in coming soon! Get ready to be verified! 🚀')}
            >
              Sign In
            </button>

            <button style={{
              padding: '0.8rem 1.8rem',
              background: 'linear-gradient(135deg, #ff00ff, #ff0080)',
              color: '#fff',
              border: '2px solid #ff00ff',
              borderRadius: '50px',
              cursor: 'pointer',
              fontWeight: 'bold',
              fontSize: '0.95rem',
              transition: 'all 0.3s ease',
              boxShadow: '0 0 20px rgba(255, 0, 255, 0.3)',
              textTransform: 'uppercase',
              letterSpacing: '1px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-3px) scale(1.05)'
              e.currentTarget.style.boxShadow = '0 0 40px rgba(255, 0, 255, 0.6)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)'
              e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 0, 255, 0.3)'
            }}
            onClick={() => alert('💰 Become a seller & get RICH! 🤑 (Coming soon)')}
            >
              Sell Now
            </button>
          </div>
        </div>
      </nav>

      {/* Cart Sidebar */}
      {showCart && (
        <div style={{
          position: 'fixed',
          right: 0,
          top: '70px',
          height: 'calc(100vh - 70px)',
          width: '420px',
          background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.1), rgba(255, 0, 255, 0.1))',
          backdropFilter: 'blur(20px)',
          boxShadow: '-10px 0 50px rgba(255, 0, 255, 0.3)',
          overflow: 'auto',
          zIndex: 40,
          borderLeft: '2px solid #00ffff',
          animation: 'slideIn 0.3s ease-out',
        }}>
          <div style={{ padding: '2rem' }}>
            <h2 style={{ fontSize: '1.5rem', fontWeight: '900', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '1px' }}>
              🛍️ YOUR CART
            </h2>
            
            {cart.length === 0 ? (
              <p style={{ color: '#00ffff', textAlign: 'center', padding: '2rem 0', fontSize: '1.1rem' }}>cart is empty bestie 😭 go shopping!</p>
            ) : (
              <>
                {cart.map((item, idx) => (
                  <div key={idx} style={{
                    background: 'rgba(0, 255, 255, 0.05)',
                    padding: '1rem',
                    borderRadius: '15px',
                    marginBottom: '1rem',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    border: '1px solid rgba(0, 255, 255, 0.2)',
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: '2.5rem' }}>{item.emoji}</div>
                      <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>{item.title}</div>
                      <div style={{ color: '#00ffff', fontWeight: 'bold', fontSize: '1.1rem' }}>${item.price}</div>
                    </div>
                    <button
                      onClick={() => removeFromCart(idx)}
                      style={{
                        background: 'linear-gradient(135deg, #ff00ff, #ff0080)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '50%',
                        padding: '0.5rem',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        fontSize: '1.2rem',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.2) rotate(90deg)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
                      ✕
                    </button>
                  </div>
                ))}
                
                <div style={{
                  borderTop: '2px solid #00ffff',
                  paddingTop: '1rem',
                  marginTop: '1rem',
                }}>
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    fontSize: '1.3rem',
                    fontWeight: 'bold',
                    marginBottom: '1rem',
                    background: 'linear-gradient(135deg, #00ffff, #ff00ff)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                  }}>
                    <span>TOTAL:</span>
                    <span>${cartTotal}</span>
                  </div>
                  
                  <button style={{
                    width: '100%',
                    padding: '1.2rem',
                    background: 'linear-gradient(135deg, #00ffff, #00ff00)',
                    color: '#000',
                    border: 'none',
                    borderRadius: '15px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    fontSize: '1rem',
                    transition: 'all 0.3s ease',
                    marginBottom: '0.8rem',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                    boxShadow: '0 0 30px rgba(0, 255, 255, 0.4)',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-3px)'
                    e.currentTarget.style.boxShadow = '0 0 50px rgba(0, 255, 255, 0.7)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)'
                    e.currentTarget.style.boxShadow = '0 0 30px rgba(0, 255, 255, 0.4)'
                  }}
                  onClick={() => alert(`🎉 CHECKOUT! ${cart.length} items - $${cartTotal} 🚀 (Payment coming soon)`)}
                  >
                    💳 CHECKOUT NOW
                  </button>

                  <button style={{
                    width: '100%',
                    padding: '0.8rem',
                    background: 'rgba(255, 0, 255, 0.2)',
                    color: '#ff00ff',
                    border: '2px solid #ff00ff',
                    borderRadius: '15px',
                    cursor: 'pointer',
                    fontWeight: 'bold',
                    transition: 'all 0.3s ease',
                    textTransform: 'uppercase',
                    letterSpacing: '1px',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 0, 255, 0.3)'
                    e.currentTarget.style.boxShadow = '0 0 30px rgba(255, 0, 255, 0.4)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(255, 0, 255, 0.2)'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                  onClick={() => setCart([])}
                  >
                    Clear
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section style={{
        maxWidth: '100%',
        margin: '0 auto',
        padding: '3rem 2rem',
        position: 'relative',
        zIndex: 10,
      }}>
        <div style={{
          background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.1), rgba(255, 0, 255, 0.1))',
          backdropFilter: 'blur(20px)',
          borderRadius: '30px',
          padding: '4rem 2rem',
          color: '#fff',
          textAlign: 'center',
          marginBottom: '3rem',
          boxShadow: '0 0 60px rgba(0, 255, 255, 0.2), inset 0 0 60px rgba(255, 0, 255, 0.1)',
          border: '2px solid rgba(0, 255, 255, 0.3)',
        }}>
          <h2 style={{
            fontSize: '4rem',
            fontWeight: '900',
            marginBottom: '1rem',
            background: 'linear-gradient(135deg, #00ffff 0%, #ff00ff 50%, #00ff00 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            animation: 'glow 3s ease-in-out infinite',
            textTransform: 'uppercase',
            letterSpacing: '3px',
          }}>
            🔥 VENDOZ VIBES 🔥
          </h2>
          <p style={{
            fontSize: '1.4rem',
            marginBottom: '2rem',
            color: '#00ffff',
            lineHeight: '1.8',
            textTransform: 'uppercase',
            letterSpacing: '1px',
            fontWeight: '600',
          }}>
            THE MOST FIRE 🔥 DIGITAL PRODUCTS<br />
            THAT YOUR BESTIE WOULD DIE FOR 💎
          </p>
          <div style={{ display: 'flex', gap: '1.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
            <button style={{
              padding: '1.2rem 3rem',
              background: 'linear-gradient(135deg, #00ffff, #00ff00)',
              color: '#000',
              fontWeight: 'bold',
              fontSize: '1.1rem',
              border: 'none',
              borderRadius: '50px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 0 40px rgba(0, 255, 255, 0.5)',
              textTransform: 'uppercase',
              letterSpacing: '2px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px) scale(1.1)'
              e.currentTarget.style.boxShadow = '0 0 80px rgba(0, 255, 255, 0.8)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)'
              e.currentTarget.style.boxShadow = '0 0 40px rgba(0, 255, 255, 0.5)'
            }}
            onClick={() => {
              setSelectedCategory('All')
              setSearchTerm('')
            }}
            >
              SHOP NOW 🛍️
            </button>

            <button style={{
              padding: '1.2rem 3rem',
              background: 'linear-gradient(135deg, #ff00ff, #ff0080)',
              color: '#fff',
              fontWeight: 'bold',
              fontSize: '1.1rem',
              border: 'none',
              borderRadius: '50px',
              cursor: 'pointer',
              transition: 'all 0.3s ease',
              boxShadow: '0 0 40px rgba(255, 0, 255, 0.5)',
              textTransform: 'uppercase',
              letterSpacing: '2px',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-5px) scale(1.1)'
              e.currentTarget.style.boxShadow = '0 0 80px rgba(255, 0, 255, 0.8)'
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0) scale(1)'
              e.currentTarget.style.boxShadow = '0 0 40px rgba(255, 0, 255, 0.5)'
            }}
            onClick={() => alert('💸 GET YOUR COIN UP! Become a seller today! 🚀')}
            >
              SELL WITH US 💰
            </button>
          </div>
        </div>

        {/* FEATURED PRODUCT SHOWCASE - Professional E-commerce Hero */}
        {(selectedFeaturedProduct || products[0]) && (
          <div style={{
            background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.05), rgba(255, 0, 255, 0.05))',
            backdropFilter: 'blur(20px)',
            borderRadius: '30px',
            padding: '3rem',
            marginBottom: '3rem',
            boxShadow: '0 0 80px rgba(0, 255, 255, 0.15), inset 0 0 80px rgba(255, 0, 255, 0.05)',
            border: '2px solid rgba(0, 255, 255, 0.3)',
            position: 'relative',
            overflow: 'hidden',
          }}>
            {/* Background glow effect */}
            <div style={{
              position: 'absolute',
              top: '-50%',
              right: '-50%',
              width: '600px',
              height: '600px',
              background: 'radial-gradient(circle, rgba(0, 255, 255, 0.1), transparent)',
              borderRadius: '50%',
              pointerEvents: 'none',
            }} />

            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
              gap: '3rem',
              alignItems: 'center',
              position: 'relative',
              zIndex: 2,
            }}>
              {/* LEFT: Main Product Image with Thumbnails */}
              <div style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1.5rem',
              }}>
                {/* Main Image */}
                <div style={{
                  background: (selectedFeaturedProduct || products[0])?.color,
                  borderRadius: '25px',
                  height: '400px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '8rem',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 20px 80px rgba(0, 255, 255, 0.3), inset 0 0 60px rgba(255, 0, 255, 0.1)',
                  border: '2px solid rgba(0, 255, 255, 0.2)',
                  animation: 'float 4s ease-in-out infinite',
                }}>
                  <div style={{
                    animation: 'float 3s ease-in-out infinite, rotate360 20s linear infinite',
                    transformOrigin: 'center',
                  }}>
                    {(selectedFeaturedProduct || products[0])?.emoji}
                  </div>
                </div>

                {/* Thumbnails Gallery */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(80px, 1fr))',
                  gap: '1rem',
                }}>
                  {[0, 1, 2, 3].map((idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedImageIndex(idx)}
                      style={{
                        background: (selectedFeaturedProduct || products[idx % products.length])?.color,
                        borderRadius: '15px',
                        height: '100px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '2.5rem',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        border: selectedImageIndex === idx ? '3px solid #00ffff' : '2px solid rgba(0, 255, 255, 0.3)',
                        boxShadow: selectedImageIndex === idx ? '0 0 30px rgba(0, 255, 255, 0.6)' : 'none',
                        transform: selectedImageIndex === idx ? 'scale(1.05)' : 'scale(1)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.border = '3px solid #ff00ff'
                        e.currentTarget.style.boxShadow = '0 0 30px rgba(255, 0, 255, 0.5)'
                      }}
                      onMouseLeave={(e) => {
                        if (selectedImageIndex !== idx) {
                          e.currentTarget.style.border = '2px solid rgba(0, 255, 255, 0.3)'
                          e.currentTarget.style.boxShadow = 'none'
                        }
                      }}
                    >
                      {(selectedFeaturedProduct || products[idx % products.length])?.emoji}
                    </div>
                  ))}
                </div>
              </div>

              {/* RIGHT: Product Details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                {/* Category Badge */}
                <div style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  background: 'linear-gradient(135deg, #ff00ff, #ff0080)',
                  color: '#000',
                  padding: '0.7rem 1.5rem',
                  borderRadius: '50px',
                  width: 'fit-content',
                  fontWeight: '800',
                  textTransform: 'uppercase',
                  fontSize: '0.85rem',
                  letterSpacing: '1px',
                  boxShadow: '0 0 20px rgba(255, 0, 255, 0.4)',
                }}>
                  ⭐ {(selectedFeaturedProduct || products[0])?.category} FEATURED
                </div>

                {/* Title */}
                <h2 style={{
                  fontSize: '2.8rem',
                  fontWeight: '900',
                  color: '#fff',
                  lineHeight: '1.2',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  background: 'linear-gradient(135deg, #00ffff, #ff00ff)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}>
                  {(selectedFeaturedProduct || products[0])?.title}
                </h2>

                {/* Rating & Sales */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2rem',
                  paddingBottom: '1rem',
                  borderBottom: '2px solid rgba(0, 255, 255, 0.2)',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <span style={{ fontSize: '1.5rem' }}>⭐</span>
                    <span style={{ fontSize: '1.3rem', fontWeight: 'bold', color: '#00ffff' }}>
                      {(selectedFeaturedProduct || products[0])?.rating}
                    </span>
                    <span style={{ color: 'rgba(0, 255, 255, 0.7)', fontSize: '0.95rem' }}>
                      ({(selectedFeaturedProduct || products[0])?.sales.toLocaleString()} reviews)
                    </span>
                  </div>
                  <div style={{
                    background: 'rgba(0, 255, 255, 0.1)',
                    padding: '0.5rem 1.2rem',
                    borderRadius: '50px',
                    fontSize: '0.9rem',
                    fontWeight: '700',
                    color: '#00ff00',
                    textTransform: 'uppercase',
                  }}>
                    ✓ Verified Seller
                  </div>
                </div>

                {/* Description */}
                <p style={{
                  fontSize: '1.1rem',
                  color: '#00ffff',
                  lineHeight: '1.8',
                  fontWeight: '500',
                }}>
                  {(selectedFeaturedProduct || products[0])?.description}
                </p>

                {/* Features List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
                  <h4 style={{ fontSize: '1.1rem', fontWeight: '800', textTransform: 'uppercase', letterSpacing: '1px' }}>
                    🔥 What's Included
                  </h4>
                  {[
                    '📦 Instant Digital Download',
                    '🔓 Lifetime Access & Updates',
                    '💬 24/7 Support & Community',
                    '📜 Certificate of Completion',
                    '🔄 Money-Back Guarantee (30 days)',
                    '🎓 Access to Private Discord Community',
                  ].map((feature, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '1rem',
                        padding: '0.8rem 1rem',
                        background: 'rgba(0, 255, 255, 0.05)',
                        borderRadius: '12px',
                        border: '1px solid rgba(0, 255, 255, 0.2)',
                        fontSize: '0.95rem',
                        fontWeight: '600',
                        transition: 'all 0.3s ease',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'rgba(0, 255, 255, 0.1)'
                        e.currentTarget.style.borderColor = '#00ffff'
                        e.currentTarget.style.transform = 'translateX(10px)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(0, 255, 255, 0.05)'
                        e.currentTarget.style.borderColor = 'rgba(0, 255, 255, 0.2)'
                        e.currentTarget.style.transform = 'translateX(0)'
                      }}
                    >
                      {feature}
                    </div>
                  ))}
                </div>

                {/* Price & CTA Section */}
                <div style={{
                  background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.1), rgba(255, 0, 255, 0.1))',
                  backdropFilter: 'blur(20px)',
                  padding: '2rem',
                  borderRadius: '20px',
                  border: '2px solid rgba(0, 255, 255, 0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '1.5rem',
                }}>
                  {/* Price */}
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: '1rem' }}>
                    <div style={{
                      fontSize: '3.5rem',
                      fontWeight: '900',
                      background: 'linear-gradient(135deg, #00ffff, #ff00ff)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}>
                      ${(selectedFeaturedProduct || products[0])?.price}
                    </div>
                    <div style={{
                      fontSize: '1rem',
                      color: 'rgba(0, 255, 255, 0.7)',
                      textDecoration: 'line-through',
                    }}>
                      ${((selectedFeaturedProduct || products[0])?.price || 0) * 1.4}
                    </div>
                    <div style={{
                      background: 'linear-gradient(135deg, #ff00ff, #ff0080)',
                      color: '#000',
                      padding: '0.5rem 1rem',
                      borderRadius: '50px',
                      fontSize: '0.9rem',
                      fontWeight: '800',
                    }}>
                      SAVE 30%
                    </div>
                  </div>

                  {/* Buttons */}
                  <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
                    <button
                      onClick={() => {
                        addToCart(selectedFeaturedProduct || products[0])
                        setNotification(`🎉 FEATURED PRODUCT ADDED! This is gonna be FIRE!`)
                        setTimeout(() => setNotification(''), 2500)
                      }}
                      style={{
                        flex: 1,
                        minWidth: '200px',
                        padding: '1.3rem 2rem',
                        background: 'linear-gradient(135deg, #00ffff, #00ff00)',
                        color: '#000',
                        fontWeight: '900',
                        fontSize: '1.1rem',
                        border: 'none',
                        borderRadius: '15px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 0 40px rgba(0, 255, 255, 0.5)',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-5px) scale(1.05)'
                        e.currentTarget.style.boxShadow = '0 0 80px rgba(0, 255, 255, 0.8)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0) scale(1)'
                        e.currentTarget.style.boxShadow = '0 0 40px rgba(0, 255, 255, 0.5)'
                      }}
                    >
                      🛍️ ADD TO CART NOW
                    </button>

                    <button
                      onClick={() => toggleLike((selectedFeaturedProduct || products[0])?.id || '')}
                      style={{
                        padding: '1.3rem 2rem',
                        background: 'rgba(255, 0, 255, 0.2)',
                        color: '#ff00ff',
                        fontWeight: '900',
                        fontSize: '1.1rem',
                        border: '2px solid #ff00ff',
                        borderRadius: '15px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        boxShadow: '0 0 20px rgba(255, 0, 255, 0.3)',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'scale(1.05)'
                        e.currentTarget.style.boxShadow = '0 0 40px rgba(255, 0, 255, 0.6)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'scale(1)'
                        e.currentTarget.style.boxShadow = '0 0 20px rgba(255, 0, 255, 0.3)'
                      }}
                    >
                      {likedProducts.has((selectedFeaturedProduct || products[0])?.id || '') ? '💖 WISHLISTED' : '🤍 WISHLIST'}
                    </button>
                  </div>

                  {/* Trust Badges */}
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(3, 1fr)',
                    gap: '0.8rem',
                    paddingTop: '1rem',
                    borderTop: '1px solid rgba(0, 255, 255, 0.2)',
                  }}>
                    {[
                      { icon: '🔒', text: 'Secure Payment' },
                      { icon: '⚡', text: 'Instant Delivery' },
                      { icon: '✓', text: 'Money Back' },
                    ].map((badge, idx) => (
                      <div
                        key={idx}
                        style={{
                          textAlign: 'center',
                          padding: '0.8rem',
                          fontSize: '0.9rem',
                          fontWeight: '700',
                          color: '#00ffff',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '0.3rem',
                        }}
                      >
                        <span style={{ fontSize: '1.5rem' }}>{badge.icon}</span>
                        <span>{badge.text}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Share Section */}
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '1rem',
                  paddingTop: '1rem',
                  borderTop: '2px solid rgba(0, 255, 255, 0.2)',
                }}>
                  <span style={{ fontWeight: '700', textTransform: 'uppercase', fontSize: '0.9rem', letterSpacing: '1px' }}>
                    📢 Share:
                  </span>
                  {['📱', '🔗', '💬'].map((icon, idx) => (
                    <button
                      key={idx}
                      style={{
                        width: '45px',
                        height: '45px',
                        borderRadius: '50%',
                        background: 'rgba(0, 255, 255, 0.1)',
                        border: '2px solid #00ffff',
                        color: '#00ffff',
                        fontSize: '1.3rem',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.background = 'linear-gradient(135deg, #00ffff, #ff00ff)'
                        e.currentTarget.style.color = '#000'
                        e.currentTarget.style.transform = 'scale(1.2) rotate(10deg)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.background = 'rgba(0, 255, 255, 0.1)'
                        e.currentTarget.style.color = '#00ffff'
                        e.currentTarget.style.transform = 'scale(1)'
                      }}
                      onClick={() => alert('🔥 Sharing coming soon! Spread the HYPE! 🚀')}
                    >
                      {icon}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1.5rem',
          marginBottom: '3rem',
        }}>
          {[
            { icon: '🔥', label: 'PRODUCTS', value: '8,234+', color: '#ff00ff' },
            { icon: '👑', label: 'SELLERS', value: '2,500+', color: '#00ffff' },
            { icon: '⭐', label: 'RATING', value: '4.8 STARS', color: '#00ff00' },
            { icon: '💰', label: 'REVENUE', value: '$5.2M+', color: '#ffff00' },
          ].map((stat, i) => (
            <div
              key={i}
              style={{
                background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.1), rgba(255, 0, 255, 0.1))',
                backdropFilter: 'blur(10px)',
                borderRadius: '20px',
                padding: '2rem 1.5rem',
                textAlign: 'center',
                boxShadow: '0 0 40px rgba(0, 255, 255, 0.1)',
                border: '2px solid rgba(0, 255, 255, 0.2)',
                transition: 'all 0.3s ease',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-15px) scale(1.05)'
                e.currentTarget.style.boxShadow = `0 0 60px ${stat.color}40`
                e.currentTarget.style.borderColor = stat.color
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0) scale(1)'
                e.currentTarget.style.boxShadow = '0 0 40px rgba(0, 255, 255, 0.1)'
                e.currentTarget.style.borderColor = 'rgba(0, 255, 255, 0.2)'
              }}
            >
              <div style={{ fontSize: '3rem', marginBottom: '0.5rem', animation: 'bounce 1s ease-in-out infinite' }}>
                {stat.icon}
              </div>
              <div style={{ color: '#00ffff', fontSize: '0.9rem', marginBottom: '0.5rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>
                {stat.label}
              </div>
              <div style={{ fontSize: '2.5rem', fontWeight: '900', color: stat.color, textShadow: `0 0 20px ${stat.color}80` }}>
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Category Filter */}
        <div style={{ marginBottom: '3rem' }}>
          <h3 style={{ fontSize: '1.8rem', fontWeight: 'bold', marginBottom: '1.5rem', textTransform: 'uppercase', letterSpacing: '2px' }}>
            🏷️ VIBES YOU WANT
          </h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setSelectedCategory(category)}
                style={{
                  padding: '0.9rem 2.2rem',
                  borderRadius: '50px',
                  fontWeight: '700',
                  fontSize: '1rem',
                  border: '2px solid',
                  cursor: 'pointer',
                  transition: 'all 0.3s ease',
                  textTransform: 'uppercase',
                  letterSpacing: '1px',
                  borderColor: selectedCategory === category ? '#ff00ff' : '#00ffff',
                  background: selectedCategory === category
                    ? 'linear-gradient(135deg, #ff00ff, #ff0080)'
                    : 'rgba(0, 255, 255, 0.1)',
                  color: selectedCategory === category ? '#000' : '#00ffff',
                  boxShadow: selectedCategory === category ? '0 0 40px rgba(255, 0, 255, 0.5)' : 'none',
                }}
                onMouseEnter={(e) => {
                  if (selectedCategory !== category) {
                    e.currentTarget.style.background = 'rgba(0, 255, 255, 0.2)'
                    e.currentTarget.style.transform = 'translateY(-3px) scale(1.05)'
                  }
                }}
                onMouseLeave={(e) => {
                  if (selectedCategory !== category) {
                    e.currentTarget.style.background = 'rgba(0, 255, 255, 0.1)'
                    e.currentTarget.style.transform = 'translateY(0) scale(1)'
                  }
                }}
              >
                {category}
              </button>
            ))}
          </div>
        </div>

        {/* Products Grid */}
        <div style={{ marginBottom: '3rem' }}>
          <h3 style={{
            fontSize: '2rem',
            fontWeight: '900',
            marginBottom: '2rem',
            textTransform: 'uppercase',
            letterSpacing: '2px',
            background: 'linear-gradient(135deg, #00ffff, #ff00ff)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}>
            {selectedCategory === 'All' ? '✨ SUPER FIRE PICKS ✨' : `🔥 ${selectedCategory.toUpperCase()}S THAT SLAP`}
          </h3>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '2rem',
          }}>
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                style={{
                  background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.08), rgba(255, 0, 255, 0.08))',
                  backdropFilter: 'blur(20px)',
                  borderRadius: '25px',
                  overflow: 'hidden',
                  boxShadow: '0 10px 50px rgba(0, 255, 255, 0.1)',
                  transition: 'all 0.4s cubic-bezier(0.34, 1.56, 0.64, 1)',
                  border: '2px solid rgba(0, 255, 255, 0.2)',
                  cursor: 'pointer',
                  position: 'relative',
                }}
                onMouseEnter={(e) => {
                  setHoveredProduct(product.id)
                  e.currentTarget.style.transform = 'translateY(-20px) scale(1.05)'
                  e.currentTarget.style.boxShadow = '0 0 80px rgba(0, 255, 255, 0.4), inset 0 0 60px rgba(255, 0, 255, 0.1)'
                  e.currentTarget.style.borderColor = '#ff00ff'
                }}
                onMouseLeave={(e) => {
                  setHoveredProduct(null)
                  e.currentTarget.style.transform = 'translateY(0) scale(1)'
                  e.currentTarget.style.boxShadow = '0 10px 50px rgba(0, 255, 255, 0.1)'
                  e.currentTarget.style.borderColor = 'rgba(0, 255, 255, 0.2)'
                }}
              >
                {/* Badge */}
                {product.badge && (
                  <div style={{
                    position: 'absolute',
                    top: '15px',
                    right: '15px',
                    background: 'linear-gradient(135deg, #ff00ff, #ff0080)',
                    color: '#000',
                    padding: '0.6rem 1.2rem',
                    borderRadius: '50px',
                    fontSize: '0.85rem',
                    fontWeight: '800',
                    zIndex: 10,
                    animation: 'pulse 1.5s ease-in-out infinite',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    boxShadow: '0 0 30px rgba(255, 0, 255, 0.6)',
                  }}>
                    {product.badge}
                  </div>
                )}

                {/* Product Image */}
                <div style={{
                  background: product.color,
                  height: '220px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '5rem',
                  position: 'relative',
                  overflow: 'hidden',
                }}>
                  <div style={{
                    animation: hoveredProduct === product.id ? 'float 2s ease-in-out infinite, rotate360 15s linear infinite' : 'none',
                    transformOrigin: 'center',
                  }}>
                    {product.emoji}
                  </div>
                </div>

                {/* Product Info */}
                <div style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '0.75rem' }}>
                    <div>
                      <div style={{
                        fontSize: '0.75rem',
                        fontWeight: '900',
                        background: 'linear-gradient(135deg, #00ffff, #00ff00)',
                        WebkitBackgroundClip: 'text',
                        WebkitTextFillColor: 'transparent',
                        marginBottom: '0.5rem',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                      }}>
                        {product.category}
                      </div>
                      <h4 style={{
                        fontWeight: '900',
                        fontSize: '1.1rem',
                        marginBottom: '0.5rem',
                        color: '#fff',
                        lineHeight: '1.3',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                      }}>
                        {product.title}
                      </h4>
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        toggleLike(product.id)
                      }}
                      style={{
                        fontSize: '1.8rem',
                        cursor: 'pointer',
                        background: 'none',
                        border: 'none',
                        transition: 'transform 0.3s ease',
                        filter: `drop-shadow(0 0 8px ${likedProducts.has(product.id) ? '#ff00ff' : '#00ffff'})`,
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.4) rotate(25deg)'}
                      onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
                    >
                      {likedProducts.has(product.id) ? '💖' : '🤍'}
                    </button>
                  </div>

                  <p style={{ color: '#00ffff', fontSize: '0.9rem', marginBottom: '1rem', lineHeight: '1.5' }}>
                    {product.description}
                  </p>

                  {/* Rating */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem' }}>
                    <span style={{ fontSize: '0.95rem', fontWeight: '700' }}>⭐ {product.rating}</span>
                    <span style={{ color: '#ff00ff', fontSize: '0.85rem', fontWeight: '600' }}>({product.sales.toLocaleString()} dripped on this)</span>
                  </div>

                  {/* Seller */}
                  <div style={{ fontSize: '0.85rem', color: '#00ffff', marginBottom: '1rem', paddingBottom: '1rem', borderBottom: '1px solid rgba(0, 255, 255, 0.2)', fontWeight: '600' }}>
                    by <span style={{ color: '#00ff00', fontWeight: '800' }}>{product.seller}</span>
                  </div>

                  {/* Price and Button */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{
                      fontSize: '2rem',
                      fontWeight: '900',
                      background: 'linear-gradient(135deg, #00ffff, #ff00ff)',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                    }}>
                      ${product.price}
                    </div>
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        addToCart(product)
                      }}
                      style={{
                        flex: 1,
                        padding: '0.9rem 1rem',
                        background: 'linear-gradient(135deg, #00ffff, #00ff00)',
                        color: '#000',
                        fontWeight: '900',
                        border: 'none',
                        borderRadius: '15px',
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        fontSize: '0.95rem',
                        textTransform: 'uppercase',
                        letterSpacing: '1px',
                        boxShadow: '0 0 20px rgba(0, 255, 255, 0.3)',
                      }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = 'translateY(-3px) scale(1.05)'
                        e.currentTarget.style.boxShadow = '0 0 40px rgba(0, 255, 255, 0.6)'
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = 'translateY(0) scale(1)'
                        e.currentTarget.style.boxShadow = '0 0 20px rgba(0, 255, 255, 0.3)'
                      }}
                    >
                      ADD IT 🛍️
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '4rem 2rem',
              background: 'linear-gradient(135deg, rgba(0, 255, 255, 0.05), rgba(255, 0, 255, 0.05))',
              backdropFilter: 'blur(10px)',
              borderRadius: '25px',
              border: '2px dashed rgba(0, 255, 255, 0.2)',
            }}>
              <div style={{ fontSize: '5rem', marginBottom: '1rem', animation: 'float 3s ease-in-out infinite' }}>🔍</div>
              <p style={{ fontSize: '1.3rem', color: '#00ffff', textTransform: 'uppercase', fontWeight: '700' }}>
                NO FIRE PRODUCTS FOR "{searchTerm}"
              </p>
              <p style={{ color: 'rgba(0, 255, 255, 0.7)', marginTop: '1rem', fontSize: '1rem', fontWeight: '600' }}>try something else bestie! 💅</p>
            </div>
          )}
        </div>

        {/* CTA Section */}
        <div style={{
          background: 'linear-gradient(135deg, #00ffff 0%, #ff00ff 50%, #00ff00 100%)',
          backgroundSize: '200% 200%',
          animation: 'gradientShift 8s ease infinite',
          borderRadius: '30px',
          padding: '4rem 2rem',
          color: '#000',
          textAlign: 'center',
          marginBottom: '3rem',
          boxShadow: '0 0 80px rgba(0, 255, 255, 0.5)',
          position: 'relative',
          overflow: 'hidden',
        }}>
          <h3 style={{ fontSize: '2.8rem', fontWeight: '900', marginBottom: '1rem', textTransform: 'uppercase', letterSpacing: '2px' }}>
            🚀 READY TO LEVEL UP? 🚀
          </h3>
          <p style={{ fontSize: '1.3rem', marginBottom: '2rem', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '1px' }}>
            BECOME A SELLER & GET THAT BAG 💰
          </p>
          <button style={{
            padding: '1.2rem 3rem',
            background: '#0a0e27',
            color: '#00ffff',
            fontWeight: '900',
            fontSize: '1.1rem',
            border: '3px solid #00ffff',
            borderRadius: '50px',
            cursor: 'pointer',
            transition: 'all 0.3s ease',
            boxShadow: '0 0 40px rgba(10, 14, 39, 0.5)',
            textTransform: 'uppercase',
            letterSpacing: '2px',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = 'translateY(-5px) scale(1.1)'
            e.currentTarget.style.boxShadow = '0 0 80px rgba(10, 14, 39, 0.8)'
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = 'translateY(0) scale(1)'
            e.currentTarget.style.boxShadow = '0 0 40px rgba(10, 14, 39, 0.5)'
          }}
          onClick={() => alert('💸 LETS GOOOO! Seller onboarding coming soon! 🚀 Get ready to make BANK!')}
          >
            START SELLING 🤑
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        background: 'rgba(0, 0, 0, 0.9)',
        backdropFilter: 'blur(20px)',
        color: '#00ffff',
        padding: '3rem 2rem',
        borderTop: '2px solid rgba(0, 255, 255, 0.2)',
        position: 'relative',
        zIndex: 10,
      }}>
        <div style={{ maxWidth: '100%', margin: '0 auto' }}>
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '2rem',
            marginBottom: '2rem',
          }}>
            <div>
              <h4 style={{ fontWeight: '900', marginBottom: '1rem', fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#ff00ff' }}>VENDOZ</h4>
              <ul style={{ listStyle: 'none' }}>
                {['About', 'Blog', 'Careers'].map(link => (
                  <li key={link} style={{ marginBottom: '0.75rem' }}>
                    <a href="#" onClick={(e) => { e.preventDefault(); alert(`${link} page - coming SOON BABY! 🔥`) }} style={{
                      color: '#00ffff',
                      textDecoration: 'none',
                      transition: 'color 0.3s ease',
                      cursor: 'pointer',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                      fontSize: '0.9rem',
                    }} onMouseEnter={(e) => e.currentTarget.style.color = '#00ff00'} onMouseLeave={(e) => e.currentTarget.style.color = '#00ffff'}>
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 style={{ fontWeight: '900', marginBottom: '1rem', fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#ff00ff' }}>FOR SELLERS</h4>
              <ul style={{ listStyle: 'none' }}>
                {['Guide', 'Pricing', 'Resources'].map(link => (
                  <li key={link} style={{ marginBottom: '0.75rem' }}>
                    <a href="#" onClick={(e) => { e.preventDefault(); alert(`${link} - GET READY! 🚀`) }} style={{
                      color: '#00ffff',
                      textDecoration: 'none',
                      transition: 'color 0.3s ease',
                      cursor: 'pointer',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                      fontSize: '0.9rem',
                    }} onMouseEnter={(e) => e.currentTarget.style.color = '#00ff00'} onMouseLeave={(e) => e.currentTarget.style.color = '#00ffff'}>
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 style={{ fontWeight: '900', marginBottom: '1rem', fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#ff00ff' }}>SUPPORT</h4>
              <ul style={{ listStyle: 'none' }}>
                {['Help', 'Contact', 'FAQ'].map(link => (
                  <li key={link} style={{ marginBottom: '0.75rem' }}>
                    <a href="#" onClick={(e) => { e.preventDefault(); alert(`${link} - WE GOT YOU! 💪`) }} style={{
                      color: '#00ffff',
                      textDecoration: 'none',
                      transition: 'color 0.3s ease',
                      cursor: 'pointer',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                      fontSize: '0.9rem',
                    }} onMouseEnter={(e) => e.currentTarget.style.color = '#00ff00'} onMouseLeave={(e) => e.currentTarget.style.color = '#00ffff'}>
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 style={{ fontWeight: '900', marginBottom: '1rem', fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '1px', color: '#ff00ff' }}>LEGAL</h4>
              <ul style={{ listStyle: 'none' }}>
                {['Privacy', 'Terms', 'Security'].map(link => (
                  <li key={link} style={{ marginBottom: '0.75rem' }}>
                    <a href="#" onClick={(e) => { e.preventDefault(); alert(`${link} - BORING BUT IMPORTANT 📋`) }} style={{
                      color: '#00ffff',
                      textDecoration: 'none',
                      transition: 'color 0.3s ease',
                      cursor: 'pointer',
                      fontWeight: '600',
                      textTransform: 'uppercase',
                      fontSize: '0.9rem',
                    }} onMouseEnter={(e) => e.currentTarget.style.color = '#00ff00'} onMouseLeave={(e) => e.currentTarget.style.color = '#00ffff'}>
                      {link}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div style={{
            borderTop: '2px solid rgba(0, 255, 255, 0.2)',
            paddingTop: '2rem',
            textAlign: 'center',
          }}>
            <p style={{ fontWeight: '900', fontSize: '1.1rem', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '1rem' }}>
              © 2025 VENDOZ - ALL RIGHTS RESERVED 🔥
            </p>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '1.5rem', fontSize: '1.8rem' }}>
              <span style={{ cursor: 'pointer', transition: 'transform 0.3s ease', animation: 'float 3s ease-in-out infinite' }}>💎</span>
              <span style={{ cursor: 'pointer', transition: 'transform 0.3s ease', animation: 'float 3s ease-in-out infinite 0.2s' }}>🔥</span>
              <span style={{ cursor: 'pointer', transition: 'transform 0.3s ease', animation: 'float 3s ease-in-out infinite 0.4s' }}>✨</span>
              <span style={{ cursor: 'pointer', transition: 'transform 0.3s ease', animation: 'float 3s ease-in-out infinite 0.6s' }}>🚀</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}
