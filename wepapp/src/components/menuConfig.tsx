import { MdDashboard, MdOutlineProductionQuantityLimits, MdAccountCircle } from "react-icons/md";
import { RiAdminFill } from "react-icons/ri";
import { FaUsers } from "react-icons/fa6";
import { TbReceiptRupee } from "react-icons/tb";
import { IoLogOut } from "react-icons/io5";
import { role,access } from "../actions/constants/common";

export const menuConfig = [
  {
    key: "/dashboard",
    label: "Dashboard",
    icon: <MdDashboard />,
    roles: [],
    permission: access.VIEW,
  },
  {
    key: "sub1",
    label: "Admin",
    icon: <RiAdminFill />,
    roles: [],
    permission: "",
    children: [
      {
        key: "/stateList",
        label: "State List",
        roles: [role.superAdmin],
        permission: access.VIEW,
      },
      {
        key: "/districtList",
        label: "District List",
        roles: [],
        permission: access.VIEW,
      },
      {
        key: "/addProductCategory",
        label: "Product Category",
        roles: [],
        excludedRoles: [role.superAdmin],
        permission: [access.EDIT ,access.CREATE ] ,
      },
      {
        key: "/listUsers",
        label: "Users List",
        roles: [],
        permission: access.VIEW,
      },
      // {
      //   key: "/memberList",
      //   label: "Member List",
      //   roles: [],
      //   permission: access.VIEW,
      // },
    ],
  },
  {
    key: "sub3",
    label: "Subscriptions",
    icon: <TbReceiptRupee />,
    roles: [],
    excludedRoles: [role.superAdmin],
    permission: access.VIEW,
    children: [
      {
        key: "/subscriptions",
        label: "Subscription List",
        roles: [],
        permission: access.VIEW,
        excludedRoles: [role.superAdmin],
      },
      {
        key: "/subscriptions/memberShipList",
        label: "MemberShips",
        roles: [],
        permission: access.VIEW,
        excludedRoles: [role.superAdmin],
      },
      {
        key: "/subscriptions/thulirMembersList",
        label: "Thulir Illam",
        roles: [],
        permission: access.VIEW,
        excludedRoles: [role.superAdmin],
      },
    ],
  },
  {
    key: "/productList",
    label: "Products",
    icon: <MdOutlineProductionQuantityLimits />,
    roles: [],
    excludedRoles: [role.superAdmin],
    permission: access.VIEW,
  },
  {
    key: "/profile",
    label: "Profile",
    icon: <MdAccountCircle />,
    roles: [],
    permission: access.COMMON_ACCESS,
  },
  {
    key: "Logout",
    label: "Logout",
    icon: <IoLogOut />,
    roles: [],
    permission: access.COMMON_ACCESS,
  },
];
