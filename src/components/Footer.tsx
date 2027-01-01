const Footer = () => {
	const currentYear = new Date().getFullYear();

	return (
		<footer className="site-footer">
			<p>© {currentYear} Jayesh Padhiar</p>
		</footer>
	);
};

export default Footer;
