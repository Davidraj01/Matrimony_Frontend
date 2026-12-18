import API from "./axios";

const unwrap = (promise) =>
  promise.then((res) => res.data).catch((err) => {
    throw err.response?.data || { message: "Something went wrong" };
  });

export const getPaymentMethods = () => unwrap(API.get("/payment/methods"));
export const createOrder = () => unwrap(API.post("/payment/create-order"));
export const verifyPayment = (data) => unwrap(API.post("/payment/verify", data));
export const submitManualPayment = (formData) => unwrap(API.post("/payment/manual", formData));
export const getMyBillings = () => unwrap(API.get("/billing/mine"));

// Invoice PDFs need the Authorization header, so a plain <a href> download
// won't carry auth — fetch as a blob and trigger the save manually instead.
export const downloadInvoice = async (billId) => {
  const res = await API.get(`/billing/${billId}/invoice`, { responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = `invoice-${billId}.pdf`;
  a.click();
  URL.revokeObjectURL(url);
};
