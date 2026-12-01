const { StatusCodes } = require("http-status-codes");
const subscriptionRepository = require("../repository/subscriptionRepository");
const thulirRepository = require("../repository/thulirRepository");
const membershipRepository = require("../repository/membershipRepository");

const resSuccessJson = {
  success: true,
  statusCode: StatusCodes.OK,
};

const regex = {
  mailFormat: /^[a-zA-Z0-9.]+@[a-zA-Z0-9.]+\.[a-zA-Z]{2,}$/
}

const generateUniqueCode = async (districtId, districtCode) => {
  const lastSubscription = await subscriptionRepository.findLastSubscriptionByDistrict(districtId);

  let nextCode = 1;

  if (lastSubscription && lastSubscription.subUniqueId) {
    const numericPart = lastSubscription.subUniqueId.replace(districtCode, '').trim();
    if (/^\d+$/.test(numericPart)) {  
      nextCode = parseInt(numericPart, 10) + 1;
    }
  }

  return `${districtCode}${nextCode.toString().padStart(4, '0')}`;
};

const generateThulirUniqueId = async (district) => {
  const lastThulir = await thulirRepository.getLatestDocument({ district: district?.districtName, tenantId: district.tenantId });

  let sequence = 1;

  if(lastThulir && lastThulir.uniqueId) {
    const numericPart = lastThulir.uniqueId.replace(district?.districtCode, '').trim();
    if(/^\d+$/.test(numericPart)){
      sequence = parseInt(numericPart, 10) + 1;
    }
  }
  return `${district.districtCode}${sequence.toString().padStart(4, '0')}`
}

const generateMembershipUniqueId = async (district) => {
  const lastMember = await membershipRepository.getLatestDocument({ district: district?.districtName, tenantId: district.tenantId });

  let sequence = 1;

  if(lastMember && lastMember.uniqueId ){
     const numericPart = lastMember.uniqueId.replace(district?.districtCode, '').trim();
     if(/\d+$/.test(numericPart)){
        sequence = parseInt(numericPart, 10) + 1;
     }
  }

  return `${district.districtCode}${sequence.toString().padStart(4, '0')}`
}

module.exports = { resSuccessJson, regex, generateUniqueCode, generateThulirUniqueId, generateMembershipUniqueId };
