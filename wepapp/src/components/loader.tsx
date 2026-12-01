import spinner from '../assets/images/tnsfspinner.gif';
const Loader = () => {
    return (
        <div className="spinner-overlay">
            <div className="spinner">
                <img className="spinner-logo" alt="Loading..." src={spinner}></img>
            </div>
        </div>
    );
};

export default Loader;