
import tnsfSpinner from '../assets/images/tnsfspinner.gif';

const GlobalLoadingSpinner = () => {
    return (
        <div className="spinner-overlay">
            <div className="spinner">
                <img className="spinner-logo" alt="Loading..." src={tnsfSpinner}></img>
            </div>
        </div>
    );
};

export default GlobalLoadingSpinner;

