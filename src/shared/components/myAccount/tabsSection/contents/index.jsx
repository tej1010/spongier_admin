import PropTypes from 'prop-types';
import Profile from './profile';
import Password from './password';
import Security from './security';

const tabComponents = {
    profile: Profile,
    password: Password,
    security: Security,
};

const Contents = ({ activeTab }) => {
    const Component = tabComponents[activeTab] || <></>;
    return <Component />
};

Contents.propTypes = {
    activeTab: PropTypes.string.isRequired,
};

export default Contents;