import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import PaymentFrom from "./PaymentFrom";

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PAYMENT_KEY);

const Payment = () => {
  return (
    <Elements stripe={stripePromise}>
      <PaymentFrom></PaymentFrom>
    </Elements>
  );
};

export default Payment;
