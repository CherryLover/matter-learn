/**
 * Tools page translations — English
 */
export default {
  title: 'Matter JSON Parser: Decode Device Data',
  description: 'Paste raw Matter device JSON, such as Home Assistant diagnostics, and see every cluster ID, attribute ID and value translated into readable names.',
  heading: 'Matter JSON Parser',
  intro: 'Parse Matter device standard data formats, automatically identify data types, translate Cluster IDs and Attribute IDs to readable names, and provide explanations for key status values.',
  parserHeading: 'Parser Tool',
  formatsHeading: 'Supported Data Formats',
  format0: 'Raw device data',
  format0Desc: '<code>attributes</code> keyed as <code>"endpoint/cluster/attribute"</code> (decimal), e.g. a Home Assistant "Download diagnostics" file or matter-server node data. It produces a device profile: device types, vendor and model, the features and accepted commands of every cluster, each labelled with the standard field it came from',
  format1: 'Device Capability Declaration',
  format1Desc: 'Contains <code>endpoints</code> with Cluster <code>commands</code>, describing the endpoints, Clusters and commands a device supports',
  format2: 'Attribute State',
  format2Desc: 'Contains <code>endpoints</code> with Cluster <code>attributes</code>, describing current attribute values of the device',
  format3: 'ReadAttribute Response',
  format3Desc: 'Contains a <code>read_results</code> array, the response from Controller reading attributes',
} as const;
