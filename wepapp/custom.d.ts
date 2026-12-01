declare namespace NodeJS {
  interface ProcessEnv {
    REACT_APP_API_URL?: string;
    REACT_APP_RENEWAL_TIME_BEFORE_EXPIRY?: string;
    REACT_APP_ROLE_MEMBER?: string;
    REACT_APP_TNSF_API_URL?: string;
    REACT_APP_CONSUMER_KEY?: string;
    REACT_APP_CONSUMER_SECRET?: string;
    REACT_APP_RAZOR_PAY_KEY_ID?: string;
    REACT_APP_TENANT_ID?: string;
    REACT_APP_THULIR_AMOUNT?: number;
    REACT_APP_THULIR_URL?: number;
  }
}