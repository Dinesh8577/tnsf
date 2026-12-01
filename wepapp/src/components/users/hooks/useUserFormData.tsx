import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { FormInstance } from 'antd/es/form';
import { role, access } from '../../../actions/constants/common';
import { userActions } from '../../../actions/userAction';
import { stateAction } from '../../../actions/stateAction';
import { districtAction } from '../../../actions/districtAction';
import { getUserFormFieldConfig } from './useUserFormConfig';
import { district, UserFormContextType } from '../../../types';
import { sessionStorageGet, sessionStorageRemove, sessionStorageSet } from '../../../services/helper';

interface UseUserFormDataProps {
  context: UserFormContextType;
  form: FormInstance;
  authValue: any;
  currentState?: any;
}

export const useUserFormData = ({
  context,
  form,
  authValue,
  currentState
}: UseUserFormDataProps) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const userRole = authValue?.role;
  const { stateId, districtName, tenantId } = authValue;

  const [districtList, setDistrictList] = useState<any[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string>('');
  const [defaultRole, setDefaultRole] = useState<string>('');
  const [selectedStateId, setSelectedStateId] = useState<string | null>(null);

  const stateList = useSelector((state: any) => state.listStateReducer);
  const usersList = useSelector((state: any) => state.usersList);
  const userRoles = useSelector((state: any) => state.getRole);
  const memberListResponse = useSelector((state: any) => state.listMembers);
  const listDistrictResponse = useSelector((state: any) => state.listDistrictReducer);
  const isSameUser = authValue?.id === currentState?.userId

  let fieldConfig = useMemo(() => getUserFormFieldConfig(context), [context]);
 
  const initialValues = useMemo(() => {
    const values: any = {};
    if (userRole === role.stateAdmin && stateId) {
      values.stateId = stateId;
    }
    if (userRole === role.districtAdmin && districtName) {
      values.districtId = districtName;
    }
    return values;
  }, [userRole, stateId, districtName]);

  const fieldValues = form.getFieldsValue();

  const handleOnSubmit = (values: any) => {
    
    const onSuccess = () => {
      form.resetFields();
      navigate('/listUsers');
    };

    if (context === 'createStateUser') {
      dispatch(userActions.createUserRequest(values,onSuccess));
    } else {
      const isValidObjectId = (id: string) => typeof id === 'string' && id.length === 24 && /^[a-f\d]{24}$/i.test(id);

      const resolveRoleId = (roleValue: string) => {
        if (isValidObjectId(roleValue)) return roleValue;
        const matched = userRoles?.roles?.find((r: any) => r.roleName === roleValue);
        return matched?.id || roleValue;
      };

      dispatch(userActions.updateUserRequest({
        userId: currentState.userId,
        editData: { 
          access: values.access, 
          districtIds: values.districtIds,
          roleId: resolveRoleId(values.roleId) , 
          stateId: selectedStateId || stateId,
          phoneNumber: values.phoneNumber,
        },
      },onSuccess));
    }
  };

  const handleFieldChange = {
    onChange: (e: any) => {
      const { name, value } = e?.target || {};
      if (name) {
        form.setFieldValue(name, value);
      }
    },
  };

  const handleStateSelect = (val:any) => {
    if(context === "createStateUser"){
      form.setFieldValue("stateId", val)
      let stateId = val
      dispatch(districtAction.listDistrictRequest(tenantId,stateId))
    }
    if(context === "editStateUser"){
      form.setFieldValue("stateId", val)
      dispatch(districtAction.listDistrictRequest(tenantId,val))
    }
    setSelectedStateId(val);
  }
 
  const handleRoleChange = (selected: { label: string; value: string }) => {
    const currentRole = userRoles.roles.filter((item:any) => item.id === selected)
  
    form.setFieldValue("roleId", currentRole[0].id);
 
    if (currentRole?.[0]?.role === role.stateAdmin.toUpperCase()) {
      const allActiveDistrictIds = districtList
        .filter((d) => d.status === "Active").filter((i:any) => authValue.districtList.some((item:any) => item.districtId === i._id))
        .map((d) => d._id);
      form.setFieldValue("access", [access.VIEW, access.EDIT, access.DELETE, access.CREATE, access.COMMON_ACCESS,access.APPROVE]);
      form.setFieldValue("districtIds", authValue.role === role.superAdmin ? districtList?.filter(i => i.status === "Active")?.map((i:any) => i._id) : allActiveDistrictIds);
    } else {
      form.setFieldValue("access", [access.VIEW, access.COMMON_ACCESS]);
      form.setFieldValue("districtIds", []);
    }
  };

  const handleDistrictSelect = (districtIds: district[]) => {
    form.setFieldValue('districtIds', districtIds);
  };


  const roleOptions = useMemo(() => {
    if (!userRoles?.isSuccess) return [];
    return userRoles.roles
  }, [userRoles]);

  const stateOptions = useMemo(() => {
    if(!stateList?.isSuccess) return [];
    return stateList.list.filter((state: any) => state.isActive).map((state: any) => state)
  }, [stateList])

  useEffect(() => {
   if(stateId && stateList?.isSuccess){
    form.setFieldValue("stateId",stateId)
   }
  },[stateList])

  useEffect(() => {
      dispatch(userActions.getRoleRequest());
      dispatch(stateAction.listStateRequest({}));
      const selectedStateId = form.getFieldValue("stateId")
      const resolvedStateId =  (() => {
        if (typeof authValue.stateId === 'string' && authValue.stateId.length === 24) {
          return authValue.stateId;
        }
        const match = stateList?.list?.find((state:any) => state.stateName === authValue.stateId);
        return match?._id || authValue.stateId;
      })();
      const verifiedStateId = typeof selectedStateId === 'string' && selectedStateId.length === 24 ? selectedStateId : resolvedStateId
      dispatch(districtAction.listDistrictRequest(tenantId,verifiedStateId));

    if (context === 'viewMember') {
      dispatch(userActions.getMemberListRequest({ page: 1, limit: 1000 }));
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [context, dispatch, tenantId,fieldValues.stateId]);

  useEffect(() => {
   if(stateId && stateList?.isSuccess){
    form.setFieldValue("stateId",stateId)
   }
  },[stateList])


  useEffect(() => {
    if (listDistrictResponse?.isSuccess) {
      const mapped = listDistrictResponse.districtList.map((item: any) => ({
        _id: item._id,
        districtName: item.districtName,
        status: item.status,
      }));
      setDistrictList(mapped);
    }
  }, [listDistrictResponse]);

  useEffect(() => {
    if (memberListResponse?.isSuccess && context === 'viewMember') {
      const user = memberListResponse.list.paginatedResults.find(
        (u: any) => u?._id === currentState?.userId
      );
      if (user) {
        const values = {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          roleId: user.roleName,
          stateId: authValue.stateName,
          districtName: user.districtName,
        };
        form.setFieldsValue(values);
        setDefaultRole(user.roleName);
      }
    }
  }, [memberListResponse, context, currentState?.userId, form, authValue.stateName]);

  useEffect(() => {
    if (
      usersList?.isSuccess &&
      userRoles?.isSuccess &&
      ['editStateUser', 'viewStateUser', 'editDistrictUser', 'viewDistrictUser'].includes(context)
    ) {
      const user = usersList?.usersList?.userList?.find(
        (u: any) => u?._id === currentState?.userId
      );      
      
      if (user) {
        const roleObj = userRoles.roles.find((r: any) => r.roleName === user.roleName);
        const values = {
          firstName: user.firstName,
          lastName: user.lastName,
          email: user.email,
          phoneNumber: user.phoneNumber,
          roleId:  roleObj?.roleName  ,
          stateId: user.stateName,
          districtIds: user.districtIds.map((item:{id:string}) => item.id),
          access: user.access ?? [access.VIEW, access.COMMON_ACCESS],
        };
        if(user._id.toString() === authValue.id){
          for (const key in fieldConfig) {
           fieldConfig[key] = {...fieldConfig[key],disabled: true}
          }
        }
        form.setFieldsValue(values);
        setCurrentUserId(user._id);
        setSelectedStateId(user.stateId);
        setDefaultRole(user.roleName);
      }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [usersList, userRoles]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if( ['editStateUser', 'viewStateUser', 'editDistrictUser', 'viewDistrictUser'].includes(context)){
        const values = form.getFieldsValue();
        sessionStorageSet("EDIT_USER_DATA", JSON.stringify({ values }));
        sessionStorageSet('CURRENT_STATE',JSON.stringify(currentState))
      };
    }
  
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);

  useEffect(() => {
  const saved = sessionStorageGet("EDIT_USER_DATA");
    if (saved) {
      try {
        const parsed = typeof saved === "string" ? JSON.parse(saved) : saved;
        if (parsed?.values) {
          form.setFieldsValue(parsed.values);
        }
      } catch (e) {
        console.warn("Failed to parse EDIT_USER_DATA from sessionStorage");
      }
    }
  }, []);

  useEffect(() => {
    return () => {
        sessionStorageRemove("EDIT_USER_DATA");
        sessionStorageRemove('CURRENT_STATE')
     };
  },[])

  return {
    form,
    handleOnSubmit,
    fieldValues,
    roleOptions,
    userRoles,
    handleFieldChange,
    districtList,
    context,
    currentUserId,
    defaultRole,
    fieldConfig,
    initialValues,
    stateList: stateOptions,
    handleRoleChange,
    handleDistrictSelect,
    handleStateSelect,
    isSameUser
  };
};
