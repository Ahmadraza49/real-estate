export default function FormStatus({ status }) {
  if (!status.text) return null;
  return (
    <p className={status.state === "success" ? "text-emerald-400 text-sm" : "text-red-400 text-sm"} role="status">
      {status.text}
    </p>
  );
}
