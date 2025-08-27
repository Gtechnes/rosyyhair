import { cn } from "./ui/cn";

const PriceFormat = ({ amount, className }) => {
  const formattedAmount = Number(amount || 0).toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  });
  return <span className={cn("", className)}>{formattedAmount}</span>;
};

export default PriceFormat;
