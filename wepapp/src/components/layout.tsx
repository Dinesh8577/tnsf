import React, { useEffect, useState } from 'react';
import { Menu } from 'antd';
import Layout, { Content, Header } from 'antd/es/layout/layout';
import Sider from 'antd/es/layout/Sider';
import { MenuProps } from 'rc-menu';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { role } from '../actions/constants/common';
import { userActions } from '../actions/userAction';
import { menuConfig } from './menuConfig';
import { hasAccess } from './permissionRoute';
import { MenuConfigItem } from '../types/index';

interface AppLayoutProps {
    children: React.ReactNode;
}

const AppLayout = ({ children }: AppLayoutProps) => {

    const navigate = useNavigate();
    const dispatch = useDispatch()
    const location = useLocation();
    const { state } = location;

    const AUTHDATA = sessionStorage.getItem('AUTHDATA')
    const authValue = AUTHDATA ? JSON.parse(AUTHDATA) : null;
    const fullName = encodeURIComponent(authValue ? `${authValue.firstName} ${authValue.lastName}` : '');
    const [collapsed, setCollapsed] = useState(window.innerWidth <= 500);
    const [height, setHeight] = useState(window.innerHeight)
    const [selectedKey, setSelectedKey] = useState(location.pathname);
    const [sideBarHeader, setSideBarHeader] = useState('');
    const [userRole, setUserRole] = useState<any>('');
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [userName, setUserName] = useState('');
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    const profile = useSelector((state: any) => state.getProfile);


    useEffect(() => {
        if (AUTHDATA) {
            const parsedData = JSON.parse(AUTHDATA);
            setUserRole(parsedData.role);
            setIsLoggedIn(true);
            if (parsedData.firstName) {
                setUserName(parsedData.firstName);
            }
            dispatch(userActions.getProfileRequest())
        }
        return () => {
            setImageUrl(null)
        } 
    }, [AUTHDATA, dispatch]);

     useEffect(() => {
        if (profile.isSuccess && profile.profileData) {
            const userData = profile.profileData;
            if (userData.profileImage?.buffer) {
              const binaryString = atob(userData.profileImage.buffer);
              const buffer = new Uint8Array(binaryString.length);
              for (let i = 0; i < binaryString.length; i++) {
                buffer[i] = binaryString.charCodeAt(i);
              }
              const blob = new Blob([buffer], { type: userData.profileImage.mimeType });
              const url = URL.createObjectURL(blob);
              setImageUrl(url);
            }
        }
      }, [profile.isSuccess, profile.profileData]);

    function generateMenuItems(authData: any, config: MenuConfigItem[]): MenuProps["items"] {
      const filterItems = (items: MenuConfigItem[]): MenuProps["items"] => {
        return items
          .map((item) => {
            if (!hasAccess(authData, item.roles, item.permission,item.excludedRoles)) return null;
    
            if (item.children && item.children.length) {
              const filteredChildren = filterItems(item.children);
              if (!filteredChildren || filteredChildren.length === 0) return null;
    
              return {
                key: item.key,
                icon: item.icon ?? null,
                label: item.label,
                children: filteredChildren,
              };
            }
    
            return {
              key: item.key,
              icon: item.icon ?? null,
              label: item.label,
            };
          })
          .filter(Boolean) as MenuProps["items"];
      };
    
      return filterItems(config);
    }

    const items = generateMenuItems(authValue, menuConfig);      
    const getHeaderText = () => {
        switch (location.pathname) {
            case '/dashboard':
                return 'Dashboard';
            case '/stateList/createState':
                if (state) {
                    return 'Edit State'
                } else {
                    return 'Add New State';
                }
            case '/stateList':
                return 'State List';
            case '/districtList/createDistrict':
                return 'Add New District'
            case '/districtList/editDistrict':
                return 'Edit District'
            case '/districtList':
                return 'District List'
            case '/addCategory':
                return 'Add Category'
            case '/addNewDistrictUsers':
                return 'Add New District User'
            case '/listUsers':
                return 'Users List';
            case '/addNewStateUsers':
                return 'Add New State User'
            case '/districtUsers':
                return 'District Users List'
            case '/profile':
                return 'Profile';
            case '/updatePassword':
                return 'Update Password';
            case '/subscriptions':
                return 'Subscription List';
            case '/subscriptions/createSubscription':
                return 'Add New Subscription';
            case '/subscriptions/editSubscription':
                return 'Edit Subscription';
            case '/subscriptions/viewSubscription':
                return 'View Subscription';
            case "/listUsers/editUsers":
                return 'Edit User';
            case "/listUsers/viewUsers":
                return 'View User';
            case "/subscriptions/createBulkSubscription":
                return "Add Bulk Subscription";
            case '/productList':
               return 'Product List';
            case "/memberList":
                return 'Member List';
            case '/subscriptions/memberShipList':
                return 'MemberShip List';
            case "/subscriptions/thulirMembersList":
                return 'Thulir Members List';
            case '/addProductCategory':
                return 'Add Product Category';
            default :
                return '';
        }
    };

    const handleSideBarMenuClick = (e: any) => {
        if (e.key === 'Logout') {
            sessionStorage.removeItem('AUTHDATA');
            sessionStorage.clear()
            navigate('/',{ replace: true });  
            // history.pushState(null, '', '/');  
            // window.history.forward();  
            // window.onpopstate = () => {
            //   window.history.forward();
            // };
        } else {
            setSelectedKey(e.key);
            navigate(e.key);
        }
    };
    const handleResize = () => {
        if (window.innerWidth <= 500) {
            setCollapsed(true);
        } else {
            setCollapsed(false);
        }
        setHeight(window.innerHeight);
    };

    const toggleSidebar = () => {
        if (window.innerWidth > 500) {
            setCollapsed(!collapsed);
        }
    };

    useEffect(() => {
        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, []);

    useEffect(() => {
        setSelectedKey(location.pathname);
    }, [location.pathname]);

    useEffect(() => {
        if (userRole === role.stateAdmin || userRole === role.stateMember) {
            setSideBarHeader('State')
        } else if (userRole === role.districtAdmin || userRole === role.districtMember) {
            setSideBarHeader('District')
        } else if (userRole === role.member) {
            setSideBarHeader('Member')
        } else if (userRole === role.superAdmin) {
            setSideBarHeader('Admin')
        }
    }, [userRole])

    return (
        <Layout className={'homepage-layout'} style={{ background: '#f0f0f0', paddingLeft: (AUTHDATA != null ? collapsed ? 80 : 200 : 0) }}>
            {AUTHDATA && <>
                <Sider className='side' theme='light' style={{ background: '#f0f0f0' }} collapsible collapsed={collapsed} onCollapse={toggleSidebar}>
                    {!collapsed && <Header className='header'>TNSF {sideBarHeader} Portal</Header>}
                    <div />
                    <Menu style={{ background: '#f0f0f0' }} defaultSelectedKeys={['/dashboard']} selectedKeys={[selectedKey]} mode="inline" items={items} onClick={handleSideBarMenuClick} />
                </Sider>
            </>}
            <Layout style={{ minHeight: '400', height: height, background: isLoggedIn ? 'none' : 'white' }}>
                {AUTHDATA && <Header className='main-header'>
                <div className="header-container">
                    <h2 style={{ margin: 0, color: 'black' }}>{getHeaderText()}</h2>
                    <div className="user-info-box">
                        {userName && <span className="welcome-message">Welcome, {userName}</span>}
                        <div className="user-avatar-wrapper" onClick={() => navigate("/profile")}>
                          <img
                            src={imageUrl || `https://ui-avatars.com/api/?name=${fullName}&size=150&background=f0f0f0&color=000000`}
                            alt="Profile"
                            className="user-avatar"
                          />
                        </div>
                    </div>
                </div>
                </Header>}
                <Content className='content-layout'>
                    <div className='main-container' style={{ background: isLoggedIn ? 'white' : '', margin: isLoggedIn ? '11px' : 'none', }}>
                        {children}
                    </div>
                </Content>
            </Layout>
        </Layout>
    )
}

export default AppLayout;