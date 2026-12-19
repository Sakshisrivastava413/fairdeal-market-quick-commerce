# Fairdeal Market

A personalized quick-commerce store for Indian grocery and household goods, where the shopping experience adapts to each **User**'s **Persona**.

## Shoppers

**User**:
A shopper using the store, identified by a name and an **Order** history. The demo has a fixed set of Users to switch between.
_Avoid_: Customer, account, profile

**Persona**:
The shopping behavior a **User** is classified into, derived from their **Order** history and never stored. It determines the **Layout** they see.
_Avoid_: Segment, user type, role

**New user**:
The **Persona** of a **User** with no **Orders**.
_Avoid_: First-time user, guest

**Regular**:
The **Persona** of a **User** with at least one **Order** who is not a **Deal Seeker**.
_Avoid_: Loyal, frequent buyer, returning user

**Deal Seeker**:
The **Persona** of a **User** for whom at least half of their **Orders** are **Discounted Orders**.
_Avoid_: Discount user, bargain hunter, deals persona

## Catalog

**Product**:
A sellable item as shoppers think of it, such as "Coca-Cola". It is never added to a **Cart** directly. Only its **Variants** are.
_Avoid_: Item, SKU

**Variant**:
A specific purchasable form of a **Product**, with its own size, **MRP** and **Selling Price**, such as "Coca-Cola 750 ml".
_Avoid_: SKU, option, size

**Value Pack**:
A **Variant** that bundles several units of a **Product**, such as "Coca-Cola 750 ml × 6".
_Avoid_: Bundle, combo, multipack

**MRP**:
The maximum retail price printed on a **Variant**'s packaging.
_Avoid_: List price, original price

**Selling Price**:
The price Fairdeal charges for one unit of a **Variant**. It is never higher than the **MRP**.
_Avoid_: Sale price, our price

**Out of Stock**:
The state of a **Variant** that currently cannot be added to a **Cart**. A **Product** is Out of Stock only when all its **Variants** are.
_Avoid_: Unavailable, sold out

## Pricing

**Discount**:
The amount by which a **Variant**'s **Selling Price** is below its **MRP**.
_Avoid_: Deal, offer, promotion, markdown

**Coupon**:
An amount taken off a whole **Cart** when its condition is met, applied automatically, such as ₹100 off a **New user**'s first **Order**. A Coupon has no effect on a **User**'s **Persona**.
_Avoid_: Offer, promo code, voucher

**Delivery Fee**:
A charge added to an **Order** whose total after **Discounts** is below the free-delivery threshold.
_Avoid_: Shipping, service charge

## Shopping

**Cart**:
A **User**'s current selection of **Variants** and quantities, not yet placed. Each **User** has their own Cart.
_Avoid_: Basket, bag, draft order, checkout

**Order Summary**:
A **Cart** shown with full pricing (**Discounts**, **Coupon**, delivery fee, total) for the **User** to review before placing it.
_Avoid_: Checkout, invoice, quote

**Order**:
A placed **Cart**, with its prices fixed at the moment of placement. It cannot be changed once placed.
_Avoid_: Purchase, transaction, booking

**Discounted Order**:
An **Order** in which more than half of the lines were bought at a **Discount**. **Coupons** do not count.
_Avoid_: Deal order, sale order

## Homepage

**Layout**:
The ordered list of **Sections** that makes up the homepage for a **Persona**.
_Avoid_: Template, page config

**Section**:
One block of the homepage, such as a **Banner**, a carousel of **Variants** or a grid of categories.
_Avoid_: Widget, module, block

**Banner**:
Promotional artwork in a **Section**. It carries no pricing of its own.
_Avoid_: Hero, promotion, ad

**Buy Again**:
A **Section** of the **Variants** a **User** has ordered most often.
_Avoid_: Reorder, usuals, frequently bought

## Assistant

**Assistant**:
The conversational shopper's helper that can search the catalog, change the **Cart** and present an **Order Summary**. It never places an **Order** without the **User**'s explicit confirmation.
_Avoid_: Bot, chatbot, agent
