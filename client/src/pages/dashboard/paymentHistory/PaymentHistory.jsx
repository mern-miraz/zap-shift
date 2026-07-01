import { useQuery } from "@tanstack/react-query";
import { useAuth } from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure";

const PaymentHistory = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();

  const { isPending, data: payments = [] } = useQuery({
    queryKey: ["payments", user?.email],
    enabled: !!user?.email,
    queryFn: async () => {
      const res = await axiosSecure.get(`/payments?email=${user.email}`);
      return res.data.data;
    },
  });

  if (isPending) {
    return (
      <div className="flex justify-center items-center min-h-[300px]">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  const totalPayments = payments.length;

  const totalAmount = payments.reduce(
    (sum, payment) => sum + payment.amount,
    0,
  );

  const lastPayment = payments[0];

  if (!payments.length) {
    return (
      <div className="hero min-h-[500px] bg-base-100 rounded-2xl">
        <div className="hero-content text-center">
          <div>
            <h1 className="text-4xl font-bold">No Payment History Found</h1>

            <p className="py-4 text-base-content/60">
              Your completed payments will appear here.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-4xl font-bold">Payment History</h2>

        <p className="text-base-content/60 mt-2">
          View all your completed parcel payments.
        </p>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <div className="stats shadow bg-base-100">
          <div className="stat">
            <div className="stat-title">Total Payments</div>

            <div className="stat-value">{totalPayments}</div>

            <div className="stat-desc">Successful transactions</div>
          </div>
        </div>

        <div className="stats shadow bg-base-100">
          <div className="stat">
            <div className="stat-title">Total Amount Paid</div>

            <div className="stat-value text-primary">৳{totalAmount}</div>

            <div className="stat-desc">Lifetime spending</div>
          </div>
        </div>

        <div className="stats shadow bg-base-100">
          <div className="stat">
            <div className="stat-title">Last Payment</div>

            <div className="stat-value text-lg">
              {new Date(lastPayment.paid_at).toLocaleDateString()}
            </div>

            <div className="stat-desc">Most recent payment</div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-base-100 rounded-2xl shadow-xl overflow-hidden">
        <div className="p-6 border-b border-base-300">
          <h3 className="text-2xl font-semibold">Transactions</h3>
        </div>

        <div className="overflow-x-auto">
          <table className="table table-zebra">
            <thead>
              <tr>
                <th>#</th>
                <th>Amount</th>
                <th>Transaction ID</th>
                <th>Date & Time</th>
                <th>Status</th>
              </tr>
            </thead>

            <tbody>
              {payments.map((payment, index) => (
                <tr key={payment._id}>
                  <td>{index + 1}</td>

                  <td>
                    <span className="font-bold text-primary">
                      ৳{payment.amount}
                    </span>
                  </td>

                  <td>
                    <div className="tooltip" data-tip={payment.transactionId}>
                      <span className="font-mono text-xs">
                        {payment.transactionId.slice(0, 18)}
                        ...
                      </span>
                    </div>
                  </td>

                  <td>{new Date(payment.paid_at).toLocaleString()}</td>

                  <td>
                    <span className="badge badge-success badge-outline">
                      Paid
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default PaymentHistory;
