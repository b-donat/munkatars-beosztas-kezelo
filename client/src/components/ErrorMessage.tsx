type ErrorMessageProps = {
  message: string;
};

export default function ErrorMessage({ message }: ErrorMessageProps) {
  return (
    <div className="alert alert-danger text-center mb-3 py-2 px-3 small">
      {message}
    </div>
  );
}
