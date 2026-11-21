import { InspectorControls } from '@wordpress/block-editor';
import { Panel, PanelBody } from '@wordpress/components';
import PostSearch from '../utils/components/PostSearch';

export default function (props) {
	const parsedProps = {
		...props,
		attributes: {
			...props.attributes,
			searchPostType: 'project',
		},
	};

	return (
		<InspectorControls>
			<Panel>
				<PanelBody title="Card Settings">
					<PostSearch {...parsedProps} />
				</PanelBody>
			</Panel>
		</InspectorControls>
	);
}
