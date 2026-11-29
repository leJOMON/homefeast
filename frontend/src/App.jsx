
import { useState, useEffect } from 'react'
import './App.css'

const categories = ['All meals', 'Veg', 'Non-Veg']

function App() {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All meals')
  const [cart, setCart] = useState([])
  const [panel, setPanel] = useState('')
  const [selectedMeal, setSelectedMeal] = useState(null)
  const [selectedPlan, setSelectedPlan] = useState('Weekly')
  const [orderNumber, setOrderNumber] = useState('')
  const [isSubmittingOrder, setIsSubmittingOrder] = useState(false)
  const [orderError, setOrderError] = useState('')
  const [customer, setCustomer] = useState({ name: '', phone: '', address: '', instructions: '' })

  // Meals are loaded from the Express API backed by MongoDB.
  const [meals, setMeals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchMeals() {
      try {
        const response = await fetch('http://localhost:5000/api/meals')

        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`)
        }

        const data = await response.json()

        // Keep the "id" field expected by the existing cart controls.
        setMeals(data.map((meal) => ({
          ...meal,
          id: meal._id,
        })))
      } catch (err) {
        console.error('Error fetching meals:', err)
        setError('Could not load meals. Make sure the HomeFeast backend is running and try again.')
      } finally {
        setLoading(false)
      }
    }

    fetchMeals()
  }, [])


  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0)
  const cartTotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0)

  function addToCart(meal) {
    setCart((current) => {
      const existing = current.find((item) => item.id === meal.id)
      if (existing) {
        return current.map((item) => item.id === meal.id
          ? { ...item, quantity: item.quantity + 1 }
          : item)
      }
      return [...current, { ...meal, quantity: 1 }]
    })
  }

  function changeQuantity(mealId, change) {
    setCart((current) => current
      .map((item) => item.id === mealId ? { ...item, quantity: item.quantity + change } : item)
      .filter((item) => item.quantity > 0))
  }

  function quantityInCart(mealId) {
    return cart.find((item) => item.id === mealId)?.quantity ?? 0
  }

  async function placeOrder(event) {
    event.preventDefault()

    if (cart.length === 0) {
      setOrderError('Your bag is empty. Add a meal before placing an order.')
      return
    }

    setIsSubmittingOrder(true)
    setOrderError('')

    try {
      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer,
          items: cart.map((item) => ({
            mealId: item.id,
            quantity: item.quantity,
          })),
          selectedPlan,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'We could not place your order. Please try again.')
      }

      setOrderNumber(data.order.orderNumber)
      setCart([])
      setPanel('confirmation')
    } catch (err) {
      console.error('Error placing order:', err)
      setOrderError(err.message || 'Something went wrong while placing your order.')
    } finally {
      setIsSubmittingOrder(false)
    }
  }

  const filteredMeals = meals.filter((meal) => {
    const matchesCategory =
      category === 'All meals' || meal.type === category

    const searchText =
      `${meal.name} ${meal.cook} ${meal.cuisine}`.toLowerCase()

    const matchesSearch = searchText.includes(search.toLowerCase())

    return matchesCategory && matchesSearch
  })

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#home">
          <span className="brand-icon">H</span>
          <span>home<span className="brand-highlight">feast</span></span>
        </a>

        <nav className="nav-links">
          <a href="#meals">Explore meals</a>
          <a href="#how-it-works">How it works</a>
          <a href="#plans">Meal plans</a>
        </nav>

        <div className="nav-actions">
          <a className="nav-cta" href="#meals">Find your meal <span>↗</span></a>
          <button className="cart-trigger" type="button" onClick={() => setPanel('cart')} aria-label={`Open cart with ${cartCount} items`}>
            Bag <span className="cart-count">{cartCount}</span>
          </button>
        </div>
      </header>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              GOOD FOOD, MADE WITH LOVE
            </div>

            <h1>
              A little taste of <span>home.</span>
            </h1>

            <p className="hero-description">
              Discover fresh, homemade meals from local cooks.
              Real food, comforting flavours, right when you need them.
            </p>

            <form
              className="search-bar"
              onSubmit={(event) => {
                event.preventDefault()
                document.getElementById('meals')?.scrollIntoView({
                  behavior: 'smooth',
                })
              }}
            >
              <span className="search-icon">⌕</span>
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search meals, cuisines or cooks..."
                aria-label="Search meals, cuisines or cooks"
              />
              <button type="submit">Explore</button>
            </form>

            <div className="hero-note">
              <span className="avatar-stack">
                <span>👩🏽</span>
                <span>👨🏻</span>
                <span>👩🏻</span>
              </span>
              <span>Made by local cooks, served with care.</span>
            </div>
          </div>

          <div className="hero-visual">
            <img
              src="https://images.unsplash.com/photo-1547592180-85f173990554?auto=format&fit=crop&w=1000&q=85"
              alt="A freshly prepared homemade meal"
            />
            <div className="floating-note">
              <span className="floating-icon">♡</span>
              <div>
                <strong>Made fresh daily</strong>
                <p>Just like home</p>
              </div>
            </div>
            <div className="hero-number">
              <strong>01</strong>
              <span>Good food.<br />Good feeling.</span>
            </div>
          </div>
        </section>

        <section className="trust-strip">
          <div><span>✳</span> Home-cooked goodness</div>
          <div><span>♡</span> Made with care</div>
          <div><span>◷</span> Flexible meal plans</div>
          <div><span>⌂</span> Your local food community</div>
        </section>

        <section className="meals-section section" id="meals">
          <div className="section-heading">
            <div>
              <p className="section-kicker">YOUR NEXT FAVOURITE MEAL</p>
              <h2>Good food, <span>close to home.</span></h2>
              <p className="section-description">
                Discover everyday favourites prepared by home cooks.
              </p>
            </div>
            <span className="meal-count">
              {filteredMeals.length} meals to explore
            </span>
          </div>

          <div className="filter-row">
            <div className="filters" aria-label="Filter meals">
              {categories.map((item) => (
                <button
                  key={item}
                  className={`filter-chip ${category === item ? 'active' : ''}`}
                  onClick={() => setCategory(item)}
                  type="button"
                >
                  {item === 'Veg' && <span className="veg-dot" />}
                  {item === 'Non-Veg' && <span className="nonveg-dot" />}
                  {item}
                </button>
              ))}
            </div>
            <span className="sample-note">Live menu · From the HomeFeast database</span>
          </div>

          {loading ? (
            <div className="empty-state">
              <span>🍲</span>
              <h3>Loading homemade meals...</h3>
              <p>Fetching the latest menu from HomeFeast.</p>
            </div>
          ) : error ? (
            <div className="empty-state">
              <span>⚠️</span>
              <h3>We couldn't load the menu</h3>
              <p>{error}</p>
            </div>
          ) : filteredMeals.length > 0 ? (
            <div className="meal-grid">
              {filteredMeals.map((meal) => (
                <article className="meal-card" key={meal.id}>
                  <div className="meal-image">
                    <img
                      src={meal.image}
                      alt={meal.name}
                      loading="lazy"
                    />
                    <span className="meal-tag">{meal.tag}</span>
                  </div>

                  <div className="meal-details">
                    <div className="meal-meta">
                      <span>{meal.cuisine}</span>
                      <span className="rating">★ {meal.rating}</span>
                    </div>
                    <h3>{meal.name}</h3>
                    <p className="cook-name">Prepared by {meal.cook}</p>

                    <div className="meal-bottom">
                      <div className="price">
                        <strong>₹{meal.price}</strong>
                        <span>/ meal</span>
                      </div>
                      <span className="meal-type">
                        <span className={meal.type === 'Veg' ? 'veg-dot' : 'nonveg-dot'} />
                        {meal.type}
                      </span>
                    </div>
                    <div className="meal-actions">
                      <button className="meal-details-button" type="button" onClick={() => { setSelectedMeal(meal); setPanel('details') }}>Details</button>
                      {quantityInCart(meal.id) === 0 ? (
                        <button className="add-cart-button" type="button" onClick={() => addToCart(meal)}>+ Add to bag</button>
                      ) : (
                        <div className="inline-cart-control" aria-label={`${meal.name} quantity controls`}>
                          <span className="added-label">✓ Added</span>
                          <div className="inline-quantity-control">
                            <button type="button" aria-label={`Remove one ${meal.name}`} onClick={() => changeQuantity(meal.id, -1)}>−</button>
                            <span aria-live="polite">{quantityInCart(meal.id)}</span>
                            <button type="button" aria-label={`Add one ${meal.name}`} onClick={() => changeQuantity(meal.id, 1)}>+</button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span>🍲</span>
              <h3>No meals found just yet</h3>
              <p>Try another search or choose a different filter.</p>
              <button
                className="outline-button"
                onClick={() => {
                  setSearch('')
                  setCategory('All meals')
                }}
              >
                Show all meals
              </button>
            </div>
          )}
        </section>

        <section className="plans-section section" id="plans">
          <div className="plans-intro">
            <p className="section-kicker">MAKE EVERY DAY EASIER</p>
            <h2>Your routine.<br /><span>Your kind of meal plan.</span></h2>
            <p>
              Less time figuring out lunch. More time enjoying food
              that feels familiar.
            </p>
            <a className="text-link" href="#meals">Explore meals <span>→</span></a>
          </div>

          <div className="plan-card">
            <span className="plan-emoji">☀️</span>
            <p className="plan-label">FOR YOUR BUSY DAYS</p>
            <h3>Daily meals</h3>
            <p>Fresh homemade food when you need it, without the fuss.</p>
            <span className="plan-footer">Flexible · Everyday comfort</span>
            <button className={`plan-select ${selectedPlan === 'Daily' ? 'selected' : ''}`} type="button" onClick={() => setSelectedPlan('Daily')}>{selectedPlan === 'Daily' ? 'Selected ✓' : 'Choose daily'}</button>
          </div>

          <div className="plan-card featured-plan">
            <span className="plan-emoji">🗓️</span>
            <p className="plan-label">FOR YOUR WEEKLY ROUTINE</p>
            <h3>Weekly plans</h3>
            <p>Make your meal routine simpler with planned home-style food.</p>
            <span className="plan-footer">Convenient · Less daily planning</span>
            <button className={`plan-select ${selectedPlan === 'Weekly' ? 'selected' : ''}`} type="button" onClick={() => setSelectedPlan('Weekly')}>{selectedPlan === 'Weekly' ? 'Selected ✓' : 'Choose weekly'}</button>
          </div>
          <div className="plan-card monthly-plan">
            <span className="plan-emoji">📅</span>
            <p className="plan-label">FOR YOUR MONTHLY ROUTINE</p>
            <h3>Monthly meals</h3>
            <p>Build a steady meal routine with a longer-term plan.</p>
            <span className="plan-footer">Planned · Everyday convenience</span>
            <button className={`plan-select ${selectedPlan === 'Monthly' ? 'selected' : ''}`} type="button" onClick={() => setSelectedPlan('Monthly')}>{selectedPlan === 'Monthly' ? 'Selected ✓' : 'Choose monthly'}</button>
          </div>
        </section>
        <section className="selected-plan-note">
          <span>Current preference: <strong>{selectedPlan}</strong> meal plan</span>
          <button type="button" onClick={() => { document.getElementById('meals')?.scrollIntoView({ behavior: 'smooth' }); }}>Browse meals</button>
        </section>

        <section className="how-section section" id="how-it-works">
          <div className="how-heading">
            <p className="section-kicker">SIMPLE AS THAT</p>
            <h2>From local kitchen to <span>your table.</span></h2>
          </div>

          <div className="steps-grid">
            <div className="step">
              <span className="step-number">01</span>
              <span className="step-icon">⌕</span>
              <h3>Find your food</h3>
              <p>Browse meals and discover local home cooks.</p>
            </div>
            <div className="step">
              <span className="step-number">02</span>
              <span className="step-icon">♡</span>
              <h3>Choose your plan</h3>
              <p>Pick meals that suit your taste and routine.</p>
            </div>
            <div className="step">
              <span className="step-number">03</span>
              <span className="step-icon">⌂</span>
              <h3>Enjoy the comfort</h3>
              <p>Get closer to the homemade food you love.</p>
            </div>
          </div>
        </section>

        <section className="cook-cta">
          <div>
            <p className="section-kicker">COOK SOMETHING WONDERFUL?</p>
            <h2>Your kitchen could be<br />someone's favourite.</h2>
            <p>Share your food with your local community.</p>
          </div>
          <a href="mailto:hello@homefeast.example" className="cook-button">
            Become a home cook <span>↗</span>
          </a>
        </section>
      </main>

      {panel && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPanel('') }}>
          <section className="modal-panel" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <div className="modal-heading">
              <div>
                <p className="section-kicker">HOMEFEAST · DEMO</p>
                <h2 id="modal-title">{panel === 'cart' ? 'Your bag' : panel === 'checkout' ? 'Delivery details' : panel === 'confirmation' ? 'Order received!' : selectedMeal?.name}</h2>
              </div>
              <button className="modal-close" type="button" onClick={() => setPanel('')} aria-label="Close dialog">×</button>
            </div>

            {panel === 'details' && selectedMeal && (
              <div className="detail-view">
                <img src={selectedMeal.image} alt={selectedMeal.name} />
                <div className="meal-meta"><span>{selectedMeal.cuisine} · {selectedMeal.type}</span><span className="rating">★ {selectedMeal.rating}</span></div>
                <p>Prepared by {selectedMeal.cook}. A home-style meal made for your everyday lunch or dinner.</p>
                <div className="detail-bottom"><strong>₹{selectedMeal.price} <small>/ meal</small></strong><button className="add-cart-button" type="button" onClick={() => { addToCart(selectedMeal); setPanel('cart') }}>Add to bag</button></div>
              </div>
            )}

            {panel === 'cart' && (
              <>
                {cart.length === 0 ? (
                  <div className="cart-empty"><span>🛍️</span><h3>Your bag is empty</h3><p>Add a homemade meal to get started.</p><button className="add-cart-button" type="button" onClick={() => { setPanel(''); document.getElementById('meals')?.scrollIntoView({ behavior: 'smooth' }) }}>Explore meals</button></div>
                ) : (
                  <>
                    <div className="cart-items">
                      {cart.map((item) => (
                        <article className="cart-item" key={item.id}>
                          <img src={item.image} alt="" />
                          <div className="cart-item-info"><h3>{item.name}</h3><p>₹{item.price} each</p><button className="remove-item" type="button" onClick={() => setCart((current) => current.filter((meal) => meal.id !== item.id))}>Remove</button></div>
                          <div className="quantity-control"><button type="button" aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}>−</button><span>{item.quantity}</span><button type="button" aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)}>+</button></div>
                        </article>
                      ))}
                    </div>
                    <div className="cart-summary"><span>Subtotal</span><strong>₹{cartTotal}</strong></div>
                    <p className="demo-disclaimer">Demo checkout: delivery charges and online payment are not connected yet.</p>
                    <button className="checkout-button" type="button" onClick={() => setPanel('checkout')}>Continue to checkout · ₹{cartTotal}</button>
                  </>
                )}
              </>
            )}

            {panel === 'checkout' && (
              <form className="checkout-form" onSubmit={placeOrder}>
                <p className="demo-disclaimer">Your selected plan: <strong>{selectedPlan}</strong>. Your order will be saved to HomeFeast. No online payment will be taken.</p>
                <label>Full name<input required value={customer.name} onChange={(event) => setCustomer({ ...customer, name: event.target.value })} placeholder="Name for delivery" /></label>
                <label>Phone number<input required inputMode="tel" pattern="[0-9+() -]{8,18}" value={customer.phone} onChange={(event) => setCustomer({ ...customer, phone: event.target.value })} placeholder="Contact number" /></label>
                <label>Delivery address<textarea required rows="3" value={customer.address} onChange={(event) => setCustomer({ ...customer, address: event.target.value })} placeholder="House, street, area and PIN code" /></label>
                <label>Delivery instructions <span className="optional-label">Optional</span><textarea rows="2" value={customer.instructions} onChange={(event) => setCustomer({ ...customer, instructions: event.target.value })} placeholder="Landmark or other details" /></label>
                <div className="cart-summary"><span>Order total</span><strong>₹{cartTotal}</strong></div>
                {orderError && <p className="order-error" role="alert">{orderError}</p>}
                <button className="checkout-button" type="submit" disabled={isSubmittingOrder || cart.length === 0}>
                  {isSubmittingOrder ? 'Placing order...' : 'Place order'}
                </button>
              </form>
            )}

            {panel === 'confirmation' && (
              <div className="confirmation-view"><span className="confirmation-icon">✓</span><p className="section-kicker">ORDER CONFIRMATION</p><h3>Thanks, {customer.name || 'food lover'}!</h3><p>Your demo order reference is <strong>{orderNumber}</strong>.</p><div className="confirmation-details"><span>Meal plan</span><strong>{selectedPlan}</strong><span>Delivery to</span><strong>{customer.address}</strong><span>Contact</span><strong>{customer.phone}</strong></div><p className="demo-disclaimer">Your order has been saved successfully in the HomeFeast database.</p><button className="checkout-button" type="button" onClick={() => setPanel('')}>Back to HomeFeast</button></div>
            )}
          </section>
        </div>
      )}

      <footer className="footer">
        <a className="brand" href="#home">
          <span className="brand-icon">H</span>
          <span>home<span className="brand-highlight">feast</span></span>
        </a>
        <p>Good food. A little closer to home.</p>
        <span className="footer-copy">HomeFeast · Project demo</span>
      </footer>
    </div>
  )
}

export default App
