"use client";
import { ArrowLeftOutlined } from "@ant-design/icons";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Alert, App, Button, Flex, Form, Input, Select, Skeleton } from "antd";
import { useRouter } from "next/navigation";
import { api } from "@/app/admin/_lib/apiClient";
import { DISTRICT_LIST_URL, DISTRICT_OPTIONS_KEY, type DistrictOptions, type DistrictRow } from "./types";

type Values = { districtCode: string; districtName: string; stateId: string };

/** Add New District: the old portal's form. The state is always Tamil Nadu, read from the database. */
export default function CreateDistrictForm() {
  const options = useQuery({ queryKey: DISTRICT_OPTIONS_KEY, queryFn: ({ signal }) => api<DistrictOptions>("GET", "/api/districts/options", undefined, signal) });
  const router = useRouter();
  const back = <Button icon={<ArrowLeftOutlined />} onClick={() => router.push(DISTRICT_LIST_URL)} style={{ marginBottom: 16 }}>Back to district list</Button>;

  if (options.isPending) return <>{back}<Skeleton active paragraph={{ rows: 4 }} /></>;
  if (options.error) return <>{back}<Alert type="error" showIcon message="Could not load the form." description={options.error.message} action={<Button size="small" onClick={() => options.refetch()}>Try again</Button>} /></>;
  if (!options.data.canCreate) {
    return <>{back}<Alert type="info" showIcon message="You can't add districts." description="Ask an administrator with create access if a district needs to be added." /></>;
  }
  const state = options.data.states[0];
  if (!state) {
    return <>{back}<Alert type="warning" showIcon message="Tamil Nadu (TN) is not in the state list yet." description="Districts are added to Tamil Nadu. Ask an administrator to add the state, then reload this page." /></>;
  }
  return <>{back}<DistrictForm state={state} /></>;
}

function DistrictForm({ state }: { state: DistrictOptions["states"][number] }) {
  const [form] = Form.useForm<Values>();
  const router = useRouter();
  const queryClient = useQueryClient();
  const { message } = App.useApp();

  const create = useMutation({
    mutationFn: (v: Values) => api<DistrictRow>("POST", "/api/districts", { districtCode: v.districtCode, districtName: v.districtName }),
    onSuccess: (district) => {
      message.success(`${district.districtName} was added`);
      void queryClient.invalidateQueries({ queryKey: ["admin", "districts"] });
      router.push(DISTRICT_LIST_URL);
    },
    onError: (e) => { message.error(e.message); },
  });

  return (
    <Form<Values>
      form={form} layout="vertical" requiredMark={false} validateTrigger="onBlur" disabled={create.isPending}
      initialValues={{ stateId: state.id }} onFinish={(v) => create.mutate(v)} style={{ maxWidth: 480 }}
    >
      <Form.Item
        name="districtCode" label="District Code" normalize={(v: string) => v.toUpperCase()}
        rules={[{ required: true, message: "Enter the district code." }, { pattern: /^[A-Z]{3,4}$/, message: "Use 3 or 4 capital letters, like CHN." }]}
      >
        <Input placeholder="Enter District code" maxLength={4} autoComplete="off" autoFocus />
      </Form.Item>
      <Form.Item
        name="districtName" label="District Name"
        rules={[
          { required: true, whitespace: true, message: "Enter the district name." },
          { max: 50, message: "Use at most 50 characters." },
          { pattern: /^[A-Za-z ]+$/, message: "Use only letters and spaces." },
        ]}
      >
        <Input placeholder="Enter District name" maxLength={50} autoComplete="off" />
      </Form.Item>
      <Form.Item name="stateId" label="State Code" extra="Districts are always added to Tamil Nadu.">
        <Select disabled options={[{ value: state.id, label: `${state.code} – ${state.name}` }]} />
      </Form.Item>
      <Flex gap={16} justify="flex-end" wrap>
        <Button onClick={() => form.resetFields()}>Reset</Button>
        <Button type="primary" htmlType="submit" loading={create.isPending}>Create district</Button>
      </Flex>
    </Form>
  );
}
