const Card = ({ children, className = '', ...props }) => {
  return (
    <div
      className={`rounded-2xl border border-white/10 bg-white/5 backdrop-blur-xl ${className}`}
      {...props}
    >
      {children}
    </div>
  );
};

export default Card;
