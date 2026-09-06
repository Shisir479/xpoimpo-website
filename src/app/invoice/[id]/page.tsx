"use client";

import { useRef } from "react";
import { useParams } from "next/navigation";
import { useGetSingleOrderQuery } from "@/redux/featured/order/orderApi";
import { Button } from "@/components/ui/button";
import { Printer, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { trackingNumber, toOrderLines } from "@/utils/order";
import { useReactToPrint } from "react-to-print";

export default function InvoicePage() {
  const params = useParams();
  const id = params?.id as string;
  const { data: order, isLoading, isError } = useGetSingleOrderQuery(id, { skip: !id });
  const printRef = useRef<HTMLDivElement>(null);
  
  const handlePrint = useReactToPrint({ contentRef: printRef });

  if (isLoading) return <div className="p-8 text-center">Loading Invoice...</div>;
  if (isError || !order) return <div className="p-8 text-center text-red-500">Invoice not found.</div>;

  const orderLines: any[] = toOrderLines(order.orderInfo);
  const topLevelTotal = typeof order.totalAmount === "number" ? order.totalAmount : (order.totalAmount as any)?.total || 0;
  // Get first product line to access shipping and discount if global is not found
  const firstLineTotal = orderLines[0]?.totalAmount;
  
  const customer: any = typeof order.customerInfo === "object" ? order.customerInfo : {};
  let addressText = customer?.address || "";
  if (customer.city) addressText += `, ${customer.city}`;
  if (customer.postalCode) addressText += ` - ${customer.postalCode}`;
  if (customer.country) addressText += `, ${customer.country}`;

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 font-sans">
      <div className="max-w-3xl mx-auto mb-6 flex justify-between items-center print:hidden">
        <Link href="/product-listing">
          <Button variant="outline" className="flex items-center gap-2">
            <ArrowLeft className="w-4 h-4" /> Back to Shop
          </Button>
        </Link>
        <div className="flex items-center gap-3">
          <Button onClick={handlePrint} className="flex items-center gap-2 bg-black text-white hover:bg-gray-800">
            <Printer className="w-4 h-4" /> Print / Save as PDF
          </Button>
        </div>
      </div>

      <div 
        ref={printRef} 
        id="print-area"
        className="max-w-3xl mx-auto bg-white p-8 md:p-12 shadow-sm rounded-lg border border-gray-200 print:shadow-none print:border-none print:p-0"
        style={{ color: "#000" }}
      >
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center pb-8 border-b">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight">Milkomart</h1>
            <p className="text-sm text-gray-500 mt-1">Order Memo / Invoice</p>
          </div>
          <div className="mt-4 md:mt-0 text-left md:text-right">
            <div className="text-lg font-bold">Invoice #{trackingNumber(order) || order._id}</div>
            <div className="text-sm text-gray-600 mt-1">Date: {new Date(order.createdAt || Date.now()).toLocaleDateString()}</div>
            <div className="text-sm border px-2 py-1 mt-2 inline-block rounded bg-gray-100 uppercase tracking-widest font-semibold">
              Status: {orderLines[0]?.status || "PROCESSING"}
            </div>
          </div>
        </div>

        {/* Customer & Shipping Info */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 my-8">
          <div>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Billed To</h3>
            <div className="font-semibold text-lg">{customer.firstName} {customer.lastName}</div>
            <div className="text-gray-600">{customer.phone}</div>
            {customer.email && <div className="text-gray-600">{customer.email}</div>}
          </div>
          <div>
            <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">Shipping Address</h3>
            <div className="text-gray-800 leading-relaxed max-w-[250px]">
              {addressText || "Delivery address not provided"}
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-8 overflow-hidden rounded-lg border border-gray-200">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-100 text-gray-700 text-sm">
                <th className="py-3 px-4 font-semibold uppercase tracking-wider w-[40%]">Product</th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider text-center">Attributes</th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider text-center">Qty</th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider text-right">Price</th>
                <th className="py-3 px-4 font-semibold uppercase tracking-wider text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {orderLines.map((line: any, idx: number) => {
                const subProducts = line.products || [];
                return subProducts.map((prod: any, pIdx: number) => (
                  <tr key={`${idx}-${pIdx}`} className="text-gray-800">
                    <td className="py-4 px-4">
                      <div className="font-medium">{prod.name || "Unknown Product"}</div>
                      {prod.sku && <div className="text-xs text-gray-500">SKU: {prod.sku}</div>}
                    </td>
                    <td className="py-4 px-4 text-center text-sm">
                      {prod.variant ? (
                        <span className="inline-flex items-center rounded-md bg-orange-50 px-2 py-1 text-xs font-semibold text-orange-700 ring-1 ring-inset ring-orange-600/20">
                          {prod.variant}
                        </span>
                      ) : (
                        <span className="text-gray-400 block">—</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-center font-medium">
                      {prod.quantity || line.quantity}
                    </td>
                    <td className="py-4 px-4 text-right">
                      ৳{prod.price?.toFixed(2) || line.selectedPrice?.toFixed(2)}
                    </td>
                    <td className="py-4 px-4 text-right font-medium">
                      ৳{prod.subtotal?.toFixed(2) || (line.selectedPrice * line.quantity)?.toFixed(2)}
                    </td>
                  </tr>
                ));
              })}
            </tbody>
          </table>
        </div>

        {/* Totals Section */}
        <div className="flex flex-col items-end border-t pt-6 gap-2 text-sm text-gray-600">
          <div className="flex justify-between w-64 pb-2 border-b">
            <span>Subtotal:</span>
            <span className="font-semibold text-gray-900">
              ৳{firstLineTotal?.subTotal?.toFixed(2) || "0.00"}
            </span>
          </div>
          <div className="flex justify-between w-64 pb-2 border-b">
            <span>Shipping ({firstLineTotal?.shipping?.name || "Standard"}):</span>
            <span className="font-semibold text-gray-900">
              ৳{firstLineTotal?.shipping?.type === "amount" 
                  ? (((topLevelTotal as number) - (firstLineTotal.subTotal as number) - (firstLineTotal.tax as number) + (firstLineTotal.discount as number)) > 0 ? ((topLevelTotal as number) - (firstLineTotal.subTotal as number) - (firstLineTotal.tax as number) + (firstLineTotal.discount as number)).toFixed(2) : "0.00")
                  : "0.00"}
            </span>
          </div>
          
          <div className="flex justify-between w-64 pb-2 border-b">
            <span>Discount:</span>
            <span className="font-semibold text-green-600">
              - ৳{firstLineTotal?.discount?.toFixed(2) || "0.00"}
            </span>
          </div>
          
          {/* HUGE BOLD Total Amount as requested */}
          <div className="flex justify-between w-full md:w-80 mt-4 rounded-xl bg-orange-50 p-4 border border-orange-200 text-orange-900">
            <span className="text-lg font-bold">Grand Total:</span>
            <span className="text-2xl lg:text-3xl font-extrabold tracking-tight">
              ৳{Number(topLevelTotal).toFixed(2)}
            </span>
          </div>
        </div>
        
        {(order as any).orderNote && (
          <div className="mt-12 text-sm text-gray-500">
            <strong>Order Note:</strong> {(order as any).orderNote}
          </div>
        )}

        {/* Footer */}
        <div className="mt-16 pt-8 border-t text-center text-sm text-gray-400 print:mt-12">
          <p>Thank you for shopping with Milkomart.</p>
          <p>For support, contact support@milkomart.com</p>
        </div>
      </div>
    </div>
  );
}
