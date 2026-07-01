import { CardElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import Swal from "sweetalert2";
import { useAuth } from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

const PaymentForm = () => {
  const stripe = useStripe();
  const elements = useElements();
  const [error, setError] = useState("");
  const { parcelId } = useParams();
  const axiosSecure = useAxiosSecure();
  const { user } = useAuth();
  const navigate = useNavigate();

  const { data: parcels = {}, isLoading } = useQuery({
    queryKey: ["parcels", parcelId],
    queryFn: async () => {
      const res = await axiosSecure.get(`/parcels/${parcelId}`);
      return res?.data?.data;
    },
  });

  if (isLoading) return <p>...Loading</p>;

  const {
    pricing: { totalCost: amount },
  } = parcels;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!stripe || !elements) return;

    const card = elements.getElement(CardElement);
    if (!card) return;

    const { error, paymentMethod } = await stripe.createPaymentMethod({
      type: "card",
      card,
    });

    if (error) {
      setError(error.message);
    } else {
      setError("");
      console.log("Payment Method", paymentMethod);
      const res = await axiosSecure.post("/create-payment-intent", {
        amount,
        parcelId,
      });

      const {
        data: { clientSecret },
      } = res;

      const result = await stripe.confirmCardPayment(clientSecret, {
        payment_method: {
          card: elements.getElement(CardElement),
          billing_details: {
            name: "miraz",
          },
        },
      });

      if (result.error) {
        setError(result.error.message);
      } else {
        setError("");
        if (result.paymentIntent.status === "succeeded") {
          console.log("Payment succeeded!");
          console.log("Result", result);
          const paymentData = {
            parcelId,
            email: user.email,
            amount,
            transactionId: result.paymentIntent.id,
            paymentMethod: result.paymentIntent.payment_method_types,
          };
          const paymentRes = await axiosSecure.post("/payments", paymentData);

          if (paymentRes.data.paymentResult.insertedId) {
            const transactionId = result.paymentIntent.id;

            // 1️⃣ Show Processing
            Swal.fire({
              title: "Processing Payment...",
              html: "Creating your receipt & tracking parcel",
              allowOutsideClick: false,
              didOpen: () => {
                Swal.showLoading();
              },
            });

            // 2️⃣ Call backend for extra data (timeline + tracking update)
            const extraRes = await axiosSecure.get(`/parcels/${parcelId}`);

            const parcelData = extraRes.data.data;

            // 3️⃣ Simulate processing delay (UX feel)
            setTimeout(() => {
              Swal.fire({
                icon: "success",
                title: "Payment Successful 🎉",
                width: 600,
                html: `
        <div style="text-align:left; font-family:Arial">

          <h3>📦 Parcel Receipt</h3>
          <hr/>

          <p><b>Amount:</b> ৳${amount}</p>
          <p><b>Status:</b> PAID ✔</p>
          <p><b>Transaction ID:</b></p>
          <code style="font-size:12px">${transactionId}</code>

          <hr/>

          <h4>🚚 Tracking Info</h4>
          <p><b>Parcel ID:</b> ${parcelId}</p>
          <p><b>Current Status:</b> Processing</p>
          <p><b>Next Step:</b> Pickup Scheduled</p>

          <hr/>

          <h4>📊 Payment Timeline</h4>
          <ul style="padding-left:15px">
            <li>✔ Payment Initiated</li>
            <li>✔ Payment Confirmed</li>
            <li>⏳ Parcel Processing Started</li>
            <li>📦 Ready for Dispatch</li>
          </ul>

          <hr/>

          <p style="font-size:12px;color:gray">
            Thank you for trusting our delivery service ❤️
          </p>

        </div>
      `,
                confirmButtonText: "Go to My Parcels →",
                confirmButtonColor: "#16a34a",
              }).then(() => {
                navigate("/dashboard/my-parcels");
              });
            }, 1200);
          }
        }
      }
    }
  };

  return (
    <div className="max-w-lg mx-auto py-10">
      <div className="card bg-base-100 shadow-2xl border border-base-300">
        <div className="card-body">
          <div className="text-center mb-4">
            <h2 className="text-3xl font-bold">💳 Payment Gateway</h2>
            <p className="text-base-content/70 mt-2">
              Complete your parcel booking payment securely.
            </p>
          </div>

          {/* Amount Section */}
          <div className="alert alert-info">
            <span>
              Total Amount: <strong>৳{amount}</strong>
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 mt-4">
            <div>
              <label className="label">
                <span className="label-text font-medium">Card Information</span>
              </label>

              <div className="border border-base-300 rounded-xl p-4 bg-base-200">
                <CardElement
                  options={{
                    style: {
                      base: {
                        fontSize: "16px",
                        color: "#374151",
                        "::placeholder": {
                          color: "#9CA3AF",
                        },
                      },
                      invalid: {
                        color: "#EF4444",
                      },
                    },
                  }}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={!stripe}
              className="btn btn-primary w-full"
            >
              {!stripe ? (
                <>
                  <span className="loading loading-spinner loading-sm"></span>
                  Loading...
                </>
              ) : (
                "Pay Now"
              )}
            </button>
            {error && <p className="text-red-500 text-xl">{error}</p>}
          </form>

          <div className="divider">Secure Payment</div>

          <div className="text-center text-sm text-base-content/60">
            🔒 Powered by Stripe. Your card information is encrypted and never
            stored on our servers.
          </div>
        </div>
      </div>
    </div>
  );
};

export default PaymentForm;
