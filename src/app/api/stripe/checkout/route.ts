import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: "2024-04-10" as any, // latest stable stripe api version
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { plan, organizationId } = body;

    if (!plan || !organizationId) {
      return NextResponse.json({ success: false, error: "Missing plan or organizationId." }, { status: 400 });
    }

    // Usually, you'd map "Pro" and "Enterprise" to actual Price IDs from your Stripe dashboard
    // For this demonstration, we'll create the Price on the fly if it's not provided,
    // or you can configure `PRO_PRICE_ID` in your .env.local
    let priceId = "";

    if (plan === "Pro") {
      priceId = process.env.STRIPE_PRO_PRICE_ID || "";
    } else if (plan === "Enterprise") {
      priceId = process.env.STRIPE_ENTERPRISE_PRICE_ID || "";
    }

    // If no price ID is configured in .env, dynamically create a test product and price on the fly
    if (!priceId) {
      const product = await stripe.products.create({
        name: `PulsePilot ${plan} Plan`,
        description: `Automated Incident Triaging - ${plan} Tier`,
      });

      const price = await stripe.prices.create({
        product: product.id,
        unit_amount: plan === "Pro" ? 4900 : 49900, // $49 or $499
        currency: "usd",
        recurring: { interval: "month" },
      });

      priceId = price.id;
    }

    const hostUrl = request.headers.get("origin") || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ["card"],
      line_items: [
        {
          price: priceId,
          quantity: 1,
        },
      ],
      mode: "subscription",
      success_url: `${hostUrl}/settings/billing?session_id={CHECKOUT_SESSION_ID}&plan=${plan}`,
      cancel_url: `${hostUrl}/settings/billing`,
      client_reference_id: organizationId,
      metadata: {
        plan,
        organizationId,
      },
    });

    return NextResponse.json({ success: true, url: session.url });
  } catch (error: any) {
    console.error("Stripe Checkout Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
