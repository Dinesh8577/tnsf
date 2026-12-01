import { Button, Flex } from "antd";

export const ThulirFormButtons = ({
  currentStep,
  handleOnCancel,
  handleNext,
  handlePrevious,
  handleSubmit,
  disableSubmit
}: any) => {
  switch (currentStep) {
    case 0:
      return (
        <Flex gap={40} justify="center" style={{ flexDirection: 'row-reverse' }}>
          <Button type="primary" onClick={handleNext}>Next</Button>
          <Button htmlType='button' onClick={handleOnCancel}>Clear</Button>
        </Flex>
      );
    case 5:
      return (
        <Flex gap={40} justify="center" style={{ flexDirection: 'row-reverse' }}>
          <Button type="primary" htmlType='submit' onClick={handleSubmit} disabled={disableSubmit}>Submit & Pay</Button>
          <Button htmlType='button' onClick={handlePrevious} disabled={disableSubmit}>Previous</Button>         
        </Flex>
      );
    case 6:
      return null
    case 7: 
      return null
    default:
      return (
        <Flex gap={40} justify="center" wrap={"wrap-reverse"} style={{ flexDirection: 'row-reverse' }}>
          <Button type="primary" onClick={handleNext}>Next</Button>
          <Button htmlType='button' onClick={handleOnCancel}>Clear</Button>
          <Button htmlType='button' onClick={handlePrevious}>Previous</Button>
        </Flex>
      );
  }
};