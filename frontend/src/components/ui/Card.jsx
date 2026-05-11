function Card({ children, className = '' }) {
  return <div className={`panel panel-padding ${className}`}>{children}</div>;
}

export default Card;
