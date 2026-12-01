export const steps = [
        { fields: ['email', 'district'] },
        { fields: ['schoolName', 'schoolType'] },
        { fields: [ 'registrationNumber', 'registrationDate'] },
        { fields: ['address', 'guideTeacher', 'guideContact'] },
        { fields: ['childCoordinatorName', 'districtCoordinatorName'] },
    ];
    
export const fieldNamesPerStep: any = {
      0: ['email', 'district', 'city'],
      1: ['schoolName', 'schoolType', 'homeLocation'],
      2: ['homeName', 'registrationNumber', 'registrationDate'],
      3: ['address', 'districtCoordinatorName', 'guideContact'],
      4: ['childCoordinatorName', ['children', 0, 'name'], ['children', 1, 'name'], "magazine"],
      5: [],
      6: [] 
    };

export const initialValue = {
        tenantId:process.env.TENANT_ID,
        email: "",
        district: "",
        city: "",
        schoolName: "",
        schoolType: "",
        homeLocation: "",
        homeName: "",
        registrationNumber: "",
        registrationDate: "",
        address: "",
        guideContact: "",
        childCoordinatorName: "",
        districtCoordinatorName: "",
        paymentStatus: "Pending",
        razorpayPaymentId:"",
        razorpayOrderId:"",
        razorpaySignature:"",
        isActive: false,
        children: [{ name: "", role: "captain"},{ name: "", role: "vice_captain"}],
        magazine: ""
    }